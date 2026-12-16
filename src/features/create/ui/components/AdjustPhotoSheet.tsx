import { useCallback, useMemo, useState, type ComponentProps } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, overlay, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { Button } from '../../../../shared/ui/Button';
import { ModalCloseButton } from '../../../../shared/ui/ModalCloseButton';
import { Text } from '../../../../shared/ui/Text';
import { PhotoFramesContext } from '../../application/PhotoFramesContext';
import {
  DEFAULT_FRAME,
  MAX_ZOOM,
  ZOOM_STEP,
  frameLookup,
  zoomFrame,
  type PhotoFrame,
  type Size,
} from '../../domain/photoFrame';
import { FramedPhoto, PhotoSpotContext } from './FramedPhoto';
import { PhotoCropBox } from './PhotoCropBox';
import { TemplateRenderer } from './TemplateRenderer';

/** The shape shown for a photo with no spot on the preview: a portrait, as on an invitation. */
const PORTRAIT_RATIO = 4 / 5;
const PREVIEW_SCALE = 0.4;
const PREVIEW_MAX_WIDTH = 360;
const BOX_MAX_HEIGHT = 280;
/** Share of the screen the photo may take, so the card under it still shows. */
const BOX_SCREEN_SHARE = 0.32;

type Props = {
  photoUris: string[];
  frames: (PhotoFrame | null)[];
  /** The photo to open on. */
  start: number;
  /** The card this goes on, shown small underneath. Null for an invitation, which is not drawn here. */
  card: Omit<ComponentProps<typeof TemplateRenderer>, 'photoUris' | 'animate' | 'compact'> | null;
  onDone: (frames: (PhotoFrame | null)[]) => void;
  onClose: () => void;
  /** Pick another picture for this spot; the changes made so far come with it. */
  onChangePhoto: (index: number, frames: (PhotoFrame | null)[]) => void;
};

/** Move and zoom each photo until the right part of it is on the card. */
export function AdjustPhotoSheet({ photoUris, frames: saved, start, card, onDone, onClose, onChangePhoto }: Props) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [index, setIndex] = useState(start);
  const [frames, setFrames] = useState(() => photoUris.map((_, i) => saved[i] ?? null));
  const [touching, setTouching] = useState(false);
  const [spots, setSpots] = useState<ReadonlyMap<string, number>>(new Map());
  const [cardHeight, setCardHeight] = useState(0);
  const lookup = useMemo(() => frameLookup(photoUris, frames), [photoUris, frames]);

  const reportSpot = useCallback((uri: string, spot: Size) => {
    if (spot.width <= 0 || spot.height <= 0) return;
    const ratio = spot.width / spot.height;
    setSpots((known) =>
      Math.abs((known.get(uri) ?? 0) - ratio) < 0.01 ? known : new Map(known).set(uri, ratio),
    );
  }, []);

  const uri = photoUris[index];
  if (!uri) return null;

  const frame = frames[index] ?? DEFAULT_FRAME;
  const setFrame = (next: PhotoFrame) =>
    setFrames((all) => all.map((old, i) => (i === index ? next : old)));

  const contentWidth = window.width - spacing.lg * 2;
  const ratio = spots.get(uri) ?? PORTRAIT_RATIO;
  const boxWidth = Math.min(contentWidth, Math.min(BOX_MAX_HEIGHT, window.height * BOX_SCREEN_SHARE) * ratio);
  const box = { width: Math.round(boxWidth), height: Math.round(boxWidth / ratio) };
  const cardWidth = Math.min(contentWidth, PREVIEW_MAX_WIDTH);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md, marginTop: insets.top + spacing.md }]}>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={styles.title}>Adjust photo</Text>
              <Text style={styles.subtitle}>Drag, pinch, or tap a face to centre it.</Text>
            </View>
            <ModalCloseButton onPress={onClose} />
          </View>

          {photoUris.length > 1 ? (
            <View style={styles.thumbs}>
              {photoUris.map((each, i) => (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={`Photo ${i + 1}`}
                  accessibilityState={{ selected: i === index }}
                  onPress={() => setIndex(i)}
                  style={[styles.thumb, i === index && styles.thumbSelected]}
                >
                  <FramedPhoto uri={each} frame={frames[i] ?? DEFAULT_FRAME} style={styles.fill} />
                </Pressable>
              ))}
            </View>
          ) : null}

          <ScrollView style={styles.scroll} contentContainerStyle={styles.content} scrollEnabled={!touching}>
            <PhotoCropBox
              key={`${index}-${uri.length}`}
              uri={uri}
              frame={frame}
              size={box}
              onChange={setFrame}
              onTouching={setTouching}
            />

            <View style={styles.zoomRow}>
              <Link label="Reset" onPress={() => setFrame(DEFAULT_FRAME)} />
              <Round
                label="−"
                name="Zoom out"
                disabled={Boolean(frame.whole) || frame.zoom <= 1}
                onPress={() => setFrame(zoomFrame(frame, frame.zoom - ZOOM_STEP))}
              />
              <Text style={styles.zoomValue}>{frame.whole ? 'Whole' : `${frame.zoom.toFixed(1)}×`}</Text>
              <Round
                label="+"
                name="Zoom in"
                disabled={!frame.whole && frame.zoom >= MAX_ZOOM}
                onPress={() => setFrame(zoomFrame(frame, frame.whole ? 1 + ZOOM_STEP : frame.zoom + ZOOM_STEP))}
              />
              <Link label="Change photo" onPress={() => onChangePhoto(index, frames)} />
            </View>

            <View style={styles.fitRow}>
              <Choice label="Fill the spot" selected={!frame.whole} onPress={() => setFrame(zoomFrame(frame, frame.zoom))} />
              <Choice
                label="Show whole photo"
                selected={Boolean(frame.whole)}
                onPress={() => setFrame({ ...frame, zoom: 1, whole: true })}
              />
            </View>

            {card ? (
              <View style={styles.preview}>
                <Text style={styles.previewLabel}>On your card</Text>
                <View
                  pointerEvents="none"
                  style={[styles.previewWindow, { width: cardWidth * PREVIEW_SCALE, height: cardHeight * PREVIEW_SCALE }]}
                >
                  <View
                    style={[styles.previewCard, { width: cardWidth, transform: [{ scale: PREVIEW_SCALE }] }]}
                    onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}
                  >
                    <PhotoSpotContext.Provider value={reportSpot}>
                      <PhotoFramesContext.Provider value={lookup}>
                        <TemplateRenderer {...card} photoUris={photoUris} animate={false} />
                      </PhotoFramesContext.Provider>
                    </PhotoSpotContext.Provider>
                  </View>
                </View>
              </View>
            ) : null}
          </ScrollView>

          <Button label="Done" onPress={() => onDone(frames)} />
        </View>
      </View>
    </Modal>
  );
}

function Round({
  label,
  name,
  disabled,
  onPress,
}: {
  label: string;
  name: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.round, disabled && styles.faded]}
    >
      <Text style={styles.roundLabel}>{label}</Text>
    </Pressable>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.choice, selected && styles.choiceSelected]}
    >
      <Text style={[styles.choiceLabel, selected && styles.choiceLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}>
      <Text style={styles.linkLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: overlay.scrim,
  },
  sheet: {
    flexShrink: 1,
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: typography.sizeLg,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  subtitle: {
    fontSize: typography.sizeSm,
    color: colors.inkSoft,
  },
  thumbs: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbSelected: {
    borderColor: colors.accent,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  scroll: {
    flexShrink: 1,
  },
  content: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  zoomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundLabel: {
    fontSize: typography.sizeXl,
    color: colors.ink,
  },
  faded: {
    opacity: 0.4,
  },
  zoomValue: {
    minWidth: 56,
    textAlign: 'center',
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  fitRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  choice: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  choiceLabel: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.inkSoft,
  },
  choiceLabelSelected: {
    color: colors.ink,
    fontWeight: typography.weightSemibold,
  },
  link: {
    minHeight: 44,
    justifyContent: 'center',
  },
  linkLabel: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.accentHover,
  },
  preview: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  previewLabel: {
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
  previewWindow: {
    overflow: 'hidden',
  },
  previewCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    transformOrigin: 'top left',
  },
});
