import { createContext, useContext, useEffect, useState } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { PhotoFramesContext } from '../../application/PhotoFramesContext';
import { DEFAULT_FRAME, placePhoto, type PhotoFrame, type Size } from '../../domain/photoFrame';

/** Set by the adjust sheet to learn the shape of the spot each photo fills on the card. */
export const PhotoSpotContext = createContext<((uri: string, spot: Size) => void) | null>(null);

/** Width over height of photos already loaded, so a photo drawn again does not jump into place. */
const knownRatios = new Map<string, number>();
const MOST_REMEMBERED = 40;

type Props = {
  uri: string;
  style?: StyleProp<ViewStyle>;
  /** Draw this frame instead of the saved one: the one being changed. */
  frame?: PhotoFrame;
  /** Told the photo's width over height once it is known. */
  onRatio?: (ratio: number) => void;
};

/** A sender's photo in its spot: moved and zoomed the way they chose, never stretched. */
export function FramedPhoto({ uri, style, frame, onRatio }: Props) {
  const saved = useContext(PhotoFramesContext).get(uri);
  const reportSpot = useContext(PhotoSpotContext);
  const shown = frame ?? saved ?? DEFAULT_FRAME;
  const [spot, setSpot] = useState<Size | null>(null);
  const [loaded, setLoaded] = useState<{ uri: string; ratio: number } | null>(null);
  const ratio = loaded?.uri === uri ? loaded.ratio : knownRatios.get(uri);
  const placed = spot && spot.width > 0 && spot.height > 0 && ratio ? placePhoto(spot, ratio, shown) : null;

  useEffect(() => {
    if (ratio) onRatio?.(ratio);
  }, [ratio, onRatio]);

  return (
    <View
      style={[styles.spot, style]}
      pointerEvents="none"
      onLayout={({ nativeEvent: { layout } }) => {
        const next = { width: layout.width, height: layout.height };
        setSpot(next);
        reportSpot?.(uri, next);
      }}
    >
      <Image
        source={{ uri }}
        style={placed ? [styles.placed, placed] : styles.fill}
        resizeMode={shown.whole ? 'contain' : 'cover'}
        onLoad={(event) => {
          const source = event.nativeEvent?.source;
          if (!source?.width || !source.height) return;
          if (knownRatios.size >= MOST_REMEMBERED) knownRatios.clear();
          knownRatios.set(uri, source.width / source.height);
          setLoaded({ uri, ratio: source.width / source.height });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  spot: {
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  placed: {
    position: 'absolute',
  },
});
