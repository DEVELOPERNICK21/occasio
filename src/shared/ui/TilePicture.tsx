import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/tokens';
import { Heart, Sparkles } from './icons/lucide';

/**
 * A painted picture at the top of a tile. It drifts very slowly, leans in while the tile is held or
 * chosen, and lets a few hearts (or sparkles) rise when touched. All of it stays still when the phone
 * asks for reduced motion.
 */
export type TileArt = {
  source: ImageSourcePropType;
  /** The tile's own colour: the picture melts into it at the bottom. */
  backdrop: string;
  /** What rises on touch, matching the little marks painted in the picture. */
  mark: 'heart' | 'sparkle';
  markColor: string;
};

const LEAN_SPRING = { damping: 16, stiffness: 220, mass: 0.7 };
const MARKS = [
  { left: '16%', size: 15, delay: 0 },
  { left: '45%', size: 20, delay: 90 },
  { left: '74%', size: 13, delay: 180 },
] as const;

type Props = {
  art: TileArt;
  /** Unique on the screen: it names this picture's fade. */
  id: string;
  /** Width divided by height. */
  shape: number;
  /** How far up the bottom edge melts into the tile. */
  fadeHeight: number;
  /** Grid position, so neighbouring pictures do not move in step. */
  index: number;
  /**
   * How many times the picture swells and settles before resting. Left out, it never stops, which
   * keeps the whole screen redrawing: on a long list of tiles give a number.
   */
  breaths?: number;
  /** Held under a finger, or the chosen one. */
  leaning: boolean;
  /** Goes up by one each time the marks should rise. 0 means not touched yet. */
  burst: number;
};

export function TilePicture({ art, id, shape, fadeHeight, index, breaths, leaning, burst }: Props) {
  const still = useReduceMotion();
  const drift = useSharedValue(0);
  const lean = useSharedValue(0);

  useEffect(() => {
    if (still) {
      drift.value = 0;
      return undefined;
    }
    // Counted in halves and reversed each time, so an even count ends where it began.
    drift.value = withDelay(
      index * 500,
      withRepeat(
        withTiming(1, { duration: 3800, easing: Easing.inOut(Easing.sin) }),
        breaths === undefined ? -1 : breaths * 2,
        true,
      ),
    );
    return () => cancelAnimation(drift);
  }, [breaths, drift, index, still]);

  useEffect(() => {
    lean.value = still ? 0 : withSpring(leaning ? 1 : 0, LEAN_SPRING);
  }, [lean, leaning, still]);

  const pictureStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + drift.value * 0.03 + lean.value * 0.05 }],
  }));

  return (
    <View
      style={[styles.frame, { aspectRatio: shape }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.Image
        source={art.source}
        style={[styles.picture, pictureStyle]}
        resizeMode="cover"
        fadeDuration={0}
      />
      <Svg style={styles.fade} width="100%" height={fadeHeight} pointerEvents="none">
        <Defs>
          <LinearGradient id={`tile-fade-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={art.backdrop} stopOpacity={0} />
            <Stop offset="1" stopColor={art.backdrop} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#tile-fade-${id})`} />
      </Svg>
      {burst > 0 && !still
        ? MARKS.map((mark) => <RisingMark key={`${burst}-${mark.left}`} art={art} {...mark} />)
        : null}
    </View>
  );
}

type RisingMarkProps = (typeof MARKS)[number] & { art: TileArt };

function RisingMark({ art, left, size, delay }: RisingMarkProps) {
  const rise = useSharedValue(0);

  useEffect(() => {
    rise.value = withDelay(delay, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }));
  }, [delay, rise]);

  const style = useAnimatedStyle(() => ({
    opacity: rise.value > 0 ? 1 - rise.value * rise.value : 0,
    transform: [{ translateY: -64 * rise.value }, { scale: 0.7 + 0.3 * rise.value }],
  }));

  return (
    <Animated.View style={[styles.mark, { left }, style]} pointerEvents="none">
      {art.mark === 'heart' ? (
        <Heart size={size} color={colors.white} fill={art.markColor} strokeWidth={1.5} />
      ) : (
        <Sparkles size={size} color={art.markColor} strokeWidth={2.4} />
      )}
    </Animated.View>
  );
}

function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  return reduceMotion;
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
  },
  // Grows from the top edge, so a head is never pushed out of the tile.
  picture: {
    width: '100%',
    height: '100%',
    transformOrigin: 'top',
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  mark: {
    position: 'absolute',
    bottom: 20,
  },
});
