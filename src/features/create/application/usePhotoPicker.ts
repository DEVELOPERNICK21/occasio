import { useCallback, useRef, useState } from 'react';
import { Linking } from 'react-native';
import ImageCropPicker, { type Image } from 'react-native-image-crop-picker';
import { env } from '../../../shared/config/env';
import {
  CARD_PHOTO_INLINE_EDGE,
  CARD_PHOTO_MAX_EDGE,
} from '../../../shared/config/media';
import type { SheetCloseReason } from '../../../shared/ui/ActionSheet';
import {
  canFixInSettings,
  describePickerError,
  type PhotoProblem,
} from '../domain/photoPickerProblem';

type PickSource = 'library' | 'camera';

export type PickedPhoto = {
  uri: string;
  fileSizeBytes?: number | null;
};

/**
 * The whole photo is kept, only made smaller: which part of it shows on the card is chosen on the
 * card (see `photoFrame.ts`), so it can be changed as often as they like.
 */
function pickOptions() {
  const compact = env.useBase64Media;
  const longestEdge = compact ? CARD_PHOTO_INLINE_EDGE : CARD_PHOTO_MAX_EDGE;
  return {
    mediaType: 'photo' as const,
    compressImageMaxWidth: longestEdge,
    compressImageMaxHeight: longestEdge,
    // Tighter compression when embedding up to 5 photos in Firestore.
    compressImageQuality: compact ? 0.45 : 0.8,
    includeBase64: compact,
    forceJpg: true,
  };
}

function photoFromPicker(image: Image): PickedPhoto {
  if (env.useBase64Media && image.data) {
    return {
      uri: `data:image/jpeg;base64,${image.data}`,
      fileSizeBytes: image.size,
    };
  }

  return {
    uri: image.path,
    fileSizeBytes: image.size,
  };
}

async function pickFromSource(
  source: PickSource,
  report: (problem: PhotoProblem) => void,
): Promise<PickedPhoto | null> {
  const options = pickOptions();

  try {
    const image =
      source === 'camera'
        ? await ImageCropPicker.openCamera(options)
        : await ImageCropPicker.openPicker(options);
    return photoFromPicker(image);
  } catch (error) {
    const problem = describePickerError(error);
    if (problem) report(problem);
    return null;
  }
}

/** Several photos from the library at once. */
async function pickManyFromLibrary(
  maxFiles: number,
  report: (problem: PhotoProblem) => void,
): Promise<PickedPhoto[]> {
  try {
    const images = await ImageCropPicker.openPicker({ ...pickOptions(), multiple: true, maxFiles });
    return images.slice(0, maxFiles).map(photoFromPicker);
  } catch (error) {
    const problem = describePickerError(error);
    if (problem) report(problem);
    return [];
  }
}

type Ask = { mode: 'one' | 'many'; maxCount: number };
type Pending = Ask & { resolve: (photos: PickedPhoto[]) => void };

/** What the screen needs to draw the source choice: pass it to `PhotoSourceSheet`. */
export type PhotoSourceSheetState = {
  visible: boolean;
  mode: Ask['mode'];
  /** How many more photos can be added. */
  remaining: number;
  onLibrary: () => void;
  onCamera: () => void;
  onClose: (reason: SheetCloseReason) => void;
};

/** What the screen needs to say something went wrong: pass it to `PhotoProblemSheet`. */
export type PhotoProblemSheetState = {
  visible: boolean;
  title: string;
  message: string;
  /** True when a switched-off permission is the cause, so Settings can fix it. */
  canOpenSettings: boolean;
  onOpenSettings: () => void;
  onClose: () => void;
};

/**
 * Gallery or camera. Asking where a photo should come from is our own sheet (see
 * `PhotoSourceSheet`), not the stock dialog; the gallery itself is Android's or iOS's own.
 */
export function usePhotoPicker() {
  const [picking, setPicking] = useState(false);
  const [ask, setAsk] = useState<(Ask & { open: boolean }) | null>(null);
  const [problem, setProblem] = useState<PhotoProblem | null>(null);
  const pending = useRef<Pending | null>(null);

  const open = useCallback(
    (mode: Ask['mode'], maxCount: number) =>
      new Promise<PickedPhoto[]>((resolve) => {
        if (picking || pending.current || maxCount < 1) {
          resolve([]);
          return;
        }
        pending.current = { mode, maxCount, resolve };
        setAsk({ mode, maxCount, open: true });
      }),
    [picking],
  );

  const settle = useCallback((photos: PickedPhoto[]) => {
    const current = pending.current;
    pending.current = null;
    current?.resolve(photos);
  }, []);

  const run = useCallback(
    async (source: PickSource) => {
      const current = pending.current;
      if (!current) return;
      setPicking(true);
      try {
        if (current.mode === 'many' && source === 'library') {
          settle(await pickManyFromLibrary(current.maxCount, setProblem));
        } else {
          const photo = await pickFromSource(source, setProblem);
          settle(photo ? [photo] : []);
        }
      } finally {
        setPicking(false);
      }
    },
    [settle],
  );

  const onClose = useCallback(
    (reason: SheetCloseReason) => {
      setAsk((current) => (current ? { ...current, open: false } : current));
      // A choice keeps the request alive: the picker opens a moment after the sheet is gone.
      if (reason === 'dismiss') settle([]);
    },
    [settle],
  );

  const sheet: PhotoSourceSheetState = {
    visible: ask?.open ?? false,
    mode: ask?.mode ?? 'many',
    remaining: ask?.maxCount ?? 0,
    onLibrary: () => void run('library'),
    onCamera: () => void run('camera'),
    onClose,
  };

  const problemSheet: PhotoProblemSheetState = {
    visible: problem !== null,
    title: problem?.title ?? '',
    message: problem?.message ?? '',
    canOpenSettings: problem ? canFixInSettings(problem) : false,
    onOpenSettings: () => void Linking.openSettings(),
    onClose: () => setProblem(null),
  };

  /** Library allows several photos at once (up to `maxCount`); camera adds one. */
  const pickPhotos = useCallback((maxCount: number) => open('many', maxCount), [open]);

  const pickPhoto = useCallback(
    async (): Promise<PickedPhoto | null> => (await open('one', 1))[0] ?? null,
    [open],
  );

  return { pickPhoto, pickPhotos, picking, sheet, problemSheet };
}
