import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { env } from '../../../../shared/config/env';
import {
  MAX_PHOTOS_BASE64,
  MAX_PHOTOS_STORAGE,
} from '../../../../shared/config/media';
import { AnalyticsEvents, trackEvent } from '../../../../shared/analytics/events';
import { Button } from '../../../../shared/ui/Button';
import { Text } from '../../../../shared/ui/Text';
import { usePhotoPicker } from '../../application/usePhotoPicker';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import { useTemplateCatalog } from '../../application/useTemplateCatalog';
import { momentHeadline } from '../../domain/audienceOccasion';
import { INVITATION_TEMPLATE, isSaveTheDate, noPhotoLine } from '../../domain/invitation';
import type { PhotoFrame } from '../../domain/photoFrame';
import { AdjustPhotoSheet } from '../components/AdjustPhotoSheet';
import { ArrangePhotosSheet } from '../components/ArrangePhotosSheet';
import { FramedPhoto } from '../components/FramedPhoto';
import { frameTone } from '../components/frameTone';
import { validatePickedPhoto } from '../../domain/photoValidation';
import type { CreateStackParamList, InviteStackParamList } from '../../../../shared/navigation/types';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenFooterCta } from '../../../../shared/ui/ScreenFooterCta';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { CreateProgress } from '../components/CreateProgress';
import { PhotoProblemSheet } from '../components/PhotoProblemSheet';
import { PhotoSourceSheet } from '../components/PhotoSourceSheet';

type Props = NativeStackScreenProps<CreateStackParamList, 'AddPhotos'>;

const environmentMaxPhotos = env.useBase64Media
  ? MAX_PHOTOS_BASE64
  : MAX_PHOTOS_STORAGE;
const photoMode = env.useBase64Media ? 'base64' : 'storage';
const TILES_PER_ROW = 3;
/** A system picker opened while a sheet is still sliding away can fail to appear on iOS. */
const AFTER_SHEET_MS = 350;

export function AddPhotosScreen({ navigation, route }: Props) {
  const { draft, setPhotoUris, setPhotoFrames } = useCreateDraftContext();
  const { pickPhoto, pickPhotos, picking, sheet, problemSheet } = usePhotoPicker();
  const [validationError, setValidationError] = useState<string | null>(null);
  const [arranging, setArranging] = useState(false);
  const [adjusting, setAdjusting] = useState<number | null>(null);
  const afterSheet = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { getById } = useTemplateCatalog();
  const { width } = useWindowDimensions();
  // Three equal tiles per row; a short last row keeps the same tile size.
  const tileWidth = (width - spacing.lg * 2 - spacing.md * (TILES_PER_ROW - 1)) / TILES_PER_ROW;
  // Story photo deck + letter use all picks; frame layouts use 1–5 slots.
  const maxPhotos = environmentMaxPhotos;

  useEffect(() => {
    if (draft.photoUris.length > maxPhotos) {
      setPhotoUris(draft.photoUris.slice(0, maxPhotos));
    }
  }, [draft.photoUris, maxPhotos, setPhotoUris]);

  useEffect(
    () => () => {
      if (afterSheet.current) clearTimeout(afterSheet.current);
    },
    [],
  );

  const handleAddMany = async () => {
    const existing = draft.photoUris.slice(0, maxPhotos).filter(Boolean);
    const remaining = maxPhotos - existing.length;
    const pickedList = await pickPhotos(remaining);
    if (pickedList.length === 0) return;

    const added: string[] = [];
    let firstError: string | null = null;
    for (const picked of pickedList) {
      const validation = validatePickedPhoto({
        uri: picked.uri,
        currentCount: existing.length + added.length,
        mode: photoMode,
        fileSizeBytes: picked.fileSizeBytes,
      });
      if (validation.valid) {
        added.push(picked.uri);
      } else if (!firstError) {
        firstError = validation.message;
      }
    }

    // The reason shows under the photos (no pop-up), so it stays put while they fix it.
    setValidationError(
      firstError
        ? added.length > 0
          ? `Some photos were not added. ${firstError}`
          : firstError
        : null,
    );

    if (added.length > 0) {
      const next = [...existing, ...added].slice(0, maxPhotos);
      setPhotoUris(next);
      trackEvent(AnalyticsEvents.photosAdded, { count: next.length });
    }
  };

  const replacePhoto = async (slotIndex: number) => {
    const picked = await pickPhoto();
    if (!picked) return;

    const currentCount = draft.photoUris.slice(0, maxPhotos).filter(Boolean).length;
    const validation = validatePickedPhoto({
      uri: picked.uri,
      currentCount,
      mode: photoMode,
      fileSizeBytes: picked.fileSizeBytes,
      isReplacing: Boolean(draft.photoUris[slotIndex]),
    });

    if (!validation.valid) {
      setValidationError(validation.message);
      return;
    }

    setValidationError(null);
    const next = [...draft.photoUris];
    next[slotIndex] = picked.uri;
    setPhotoUris(next.filter(Boolean).slice(0, maxPhotos));
    trackEvent(AnalyticsEvents.photosAdded, {
      count: next.filter(Boolean).slice(0, maxPhotos).length,
    });
  };

  const removePhoto = (slotIndex: number) => {
    const next = draft.photoUris.filter((_, i) => i !== slotIndex);
    setPhotoUris(next);
    setValidationError(null);
  };

  const slots = Array.from({ length: maxPhotos }, (_, i) => i);
  const filledCount = draft.photoUris.slice(0, maxPhotos).filter(Boolean).length;
  const isInvitation = draft.templateType === INVITATION_TEMPLATE;
  // The design was chosen first, so this step knows how many photos it holds. An invitation needs none.
  const design = !isInvitation && draft.templateId ? getById(draft.templateId) : null;
  const needed = isInvitation ? 0 : Math.max(1, design?.photoSlots ?? 1);
  const short = Math.max(0, needed - filledCount);
  // Set when they came back from a later step for the photos: done returns there.
  const changing = route.params?.change === true;

  const next = () => {
    if (changing) {
      navigation.goBack();
    } else if (isInvitation) {
      (navigation as unknown as NativeStackNavigationProp<InviteStackParamList>).navigate('InviteDetails');
    } else {
      navigation.navigate(draft.templateId ? 'Details' : 'TemplateRecommend');
    }
  };

  return (
    <Screen
      title="Photos"
      subtitle={
        isInvitation && draft.invitation
          ? `${noPhotoLine(draft.invitation.occasion)} The first photo you add is the portrait.`
          : needed === 1
            ? `This design uses one photo. You can add up to ${maxPhotos}.`
            : `This design uses ${needed} photos.`
      }
      progress={
        <CreateProgress
          stage="photos"
          ready={filledCount > 0 && short === 0}
          noPhotos={Boolean(draft.invitation && isSaveTheDate(draft.invitation))}
        />
      }
      onBack={() => navigation.goBack()}
      footer={
        <ScreenFooterCta
          label={changing ? 'Done' : isInvitation && filledCount === 0 ? 'Skip for now' : 'Next'}
          disabled={short > 0 || picking}
          hint={
            short === 0
              ? undefined
              : filledCount > 0
                ? `Add ${short} more ${short === 1 ? 'photo' : 'photos'}`
                : needed === 1
                  ? 'Add a photo'
                  : `Add ${needed} photos`
          }
          loading={picking}
          onPress={next}
        />
      }
    >
      {design && !draft.editingCreationId ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Design: ${design.title}. Change`}
          onPress={() => navigation.navigate('TemplateRecommend', { change: true })}
          style={({ pressed }) => [styles.design, pressed && styles.pressed]}
        >
          <Text style={styles.designLabel}>Design</Text>
          <Text style={styles.designName}>{design.title}</Text>
          <Text style={styles.designChange}>Change</Text>
        </Pressable>
      ) : null}
      <View style={styles.row}>
        {slots.map((i) => {
          const uri = draft.photoUris[i];
          return (
            <PhotoSlot
              key={i}
              width={tileWidth}
              uri={uri}
              number={i + 1}
              disabled={picking}
              onPick={() => (uri ? setAdjusting(i) : void handleAddMany())}
              onRemove={uri ? () => removePhoto(i) : undefined}
            />
          );
        })}
      </View>
      <Text style={styles.counter}>
        {filledCount} of {maxPhotos} added
      </Text>
      {filledCount < maxPhotos ? (
        <View style={styles.pickAction}>
          <Button
            label={filledCount === 0 ? 'Choose photos' : 'Add more photos'}
            variant="secondary"
            loading={picking}
            onPress={() => void handleAddMany()}
          />
        </View>
      ) : null}
      {design && design.photoSlots > 1 && filledCount > 1 && short === 0 ? (
        <View style={styles.pickAction}>
          <Button label="Change which photo goes where" variant="ghost" onPress={() => setArranging(true)} />
        </View>
      ) : null}
      {validationError ? (
        <Text style={styles.error}>{validationError}</Text>
      ) : null}
      <Text style={styles.hint}>
        {isInvitation
          ? 'Face cut off? Tap the photo to move or zoom it. The others become a stack guests can swipe through.'
          : 'Face cut off? Tap the photo to move or zoom it. Photos upload when you share.'}
      </Text>
      <PhotoSourceSheet {...sheet} />
      <PhotoProblemSheet {...problemSheet} />
      {adjusting !== null && draft.photoUris[adjusting] ? (
        <AdjustPhotoSheet
          photoUris={draft.photoUris.filter(Boolean)}
          frames={draft.photoFrames ?? []}
          start={adjusting}
          card={
            design
              ? {
                  definition: design,
                  occasion: draft.occasion,
                  templateType: draft.templateType,
                  recipientName: draft.recipientName,
                  message: draft.message,
                  fromName: draft.fromName,
                }
              : null
          }
          onClose={() => setAdjusting(null)}
          onDone={(frames: (PhotoFrame | null)[]) => {
            setPhotoFrames(frames);
            setAdjusting(null);
          }}
          onChangePhoto={(index, frames) => {
            setPhotoFrames(frames);
            setAdjusting(null);
            afterSheet.current = setTimeout(() => void replacePhoto(index), AFTER_SHEET_MS);
          }}
        />
      ) : null}
      {arranging && design ? (
        <ArrangePhotosSheet
          template={design}
          photoUris={draft.photoUris.filter(Boolean)}
          headline={momentHeadline(draft.templateType, draft.occasion) ?? 'Your words'}
          tone={frameTone(draft.occasion, draft.templateType)}
          onClose={() => setArranging(false)}
          onConfirm={(ordered) => {
            setPhotoUris(ordered);
            setArranging(false);
          }}
        />
      ) : null}
    </Screen>
  );
}

function PhotoSlot({
  width,
  uri,
  number,
  disabled,
  onPick,
  onRemove,
}: {
  width: number;
  uri?: string;
  number: number;
  disabled: boolean;
  onPick: () => void;
  onRemove?: () => void;
}) {
  return (
    <View style={[styles.slotWrap, { width }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={uri ? `Adjust photo ${number}` : 'Add photo'}
        disabled={disabled}
        onPress={onPick}
        style={[styles.slot, uri ? styles.slotFilled : styles.slotEmpty]}
      >
        {uri ? (
          <>
            <FramedPhoto uri={uri} style={styles.image} />
            <View style={styles.adjustTag} pointerEvents="none">
              <Text style={styles.adjustLabel}>Adjust</Text>
            </View>
          </>
        ) : (
          <View style={styles.emptyContent}>
            <Text style={styles.plus}>+</Text>
            <Text style={styles.slotLabel}>Add</Text>
          </View>
        )}
      </Pressable>
      {uri && onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove photo"
          disabled={disabled}
          onPress={onRemove}
          style={styles.removeBtn}
          hitSlop={8}
        >
          <Text style={styles.removeLabel}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  slotWrap: {
    position: 'relative',
  },
  slot: {
    aspectRatio: 5 / 4,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slotEmpty: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.sidebar,
  },
  slotFilled: {
    borderWidth: 1,
    borderColor: colors.accent,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  adjustTag: {
    position: 'absolute',
    left: spacing.xs,
    bottom: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: colors.ink,
  },
  adjustLabel: {
    color: colors.surface,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
  },
  emptyContent: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  plus: {
    fontSize: typography.sizeLg,
    color: colors.accent,
    fontWeight: typography.weightSemibold,
  },
  slotLabel: {
    fontSize: typography.sizeXs,
    color: colors.muted,
    fontWeight: typography.weightMedium,
  },
  removeBtn: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeLabel: {
    color: colors.surface,
    fontSize: typography.sizeMd,
    lineHeight: 20,
    fontWeight: typography.weightSemibold,
  },
  counter: {
    marginTop: spacing.md,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.inkSoft,
  },
  pickAction: {
    marginTop: spacing.md,
  },
  design: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sidebar,
  },
  pressed: {
    opacity: 0.85,
  },
  designLabel: {
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
  designName: {
    flex: 1,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  designChange: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.accentHover,
  },
  error: {
    marginTop: spacing.xs,
    fontSize: typography.sizeSm,
    color: colors.error,
    lineHeight: typography.sizeSm * 1.4,
  },
  hint: {
    marginTop: spacing.sm,
    fontSize: typography.sizeSm,
    color: colors.muted,
    lineHeight: typography.sizeSm * 1.4,
  },
});
