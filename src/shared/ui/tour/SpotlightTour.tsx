import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type ScrollView,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, overlay, radius, shadow, spacing, typography } from '../../theme/tokens';
import { Button } from '../Button';
import { Text } from '../Text';
import { useTourRegistry } from './TourRegistry';

export type SpotlightStep = {
  id: string;
  body: string;
};

type Props = {
  visible: boolean;
  step: SpotlightStep | null;
  stepIndex: number;
  stepCount: number;
  onNext: () => void;
  onSkip: () => void;
  scrollRef?: RefObject<ScrollView | null>;
  /** List offset from the screen's `onScroll`. Scroll-into-view adds to this, not a guessed 0. */
  contentOffsetY?: number;
};

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Measured = Rect & { id: string };

type TooltipEdge = {
  top?: number;
  bottom?: number;
};

/** Space between the measured control and the edge of the hole. */
const CUTOUT_PAD = spacing.sm;
const TOOLTIP_GAP = spacing.md;
/** Keep the anchor inside the scroll view, clear of the top chrome and the card. */
const SCROLL_TOP_MARGIN = 100;
const SCROLL_BOTTOM_MARGIN = 180;
const REMEASURE_MS = 250;
/** Room the card needs before it flips above the hole. */
const CARD_MIN = 160;
const CARD_FALLBACK_MS = 400;
const MEASURE_RETRY_MS = 50;
const MEASURE_RETRIES = 4;
/** First scroll, then one correction if the anchor is still outside the band. */
const MAX_SCROLL_ATTEMPTS = 2;

/**
 * One spotlight step over a registered anchor. The dim is a single SVG fill
 * with a rounded hole. Taps on the hole do nothing, so the control underneath
 * does not fire. Android back skips the tour. Card copy comes from `step.body`.
 */
export function SpotlightTour({
  visible,
  step,
  stepIndex,
  stepCount,
  onNext,
  onSkip,
  scrollRef,
  contentOffsetY,
}: Props) {
  const { get, version } = useTourRegistry();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const rootRef = useRef<View>(null);
  /** Fallback offset when the screen does not pass `contentOffsetY`. Not cleared on hide. */
  const offsetYRef = useRef(0);
  const contentOffsetRef = useRef(0);
  if (contentOffsetY !== undefined) contentOffsetRef.current = contentOffsetY;
  const scrollAttempts = useRef(0);
  const extraWaits = useRef(0);
  const attemptStep = useRef<string | null>(null);
  const anchorWindowYRef = useRef<number | null>(null);
  const lastReportedRef = useRef<number | null>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [measured, setMeasured] = useState<Measured | null>(null);
  const [cardHeight, setCardHeight] = useState(0);
  const [fallback, setFallback] = useState(false);

  const stepId = step?.id;
  const open = visible && step != null;

  useEffect(() => {
    if (!visible || !stepId) {
      attemptStep.current = null;
      scrollAttempts.current = 0;
      extraWaits.current = 0;
      anchorWindowYRef.current = null;
      lastReportedRef.current = null;
      setMeasured(null);
      return undefined;
    }
    if (attemptStep.current !== stepId) {
      attemptStep.current = stepId;
      scrollAttempts.current = 0;
      extraWaits.current = 0;
      anchorWindowYRef.current = null;
      lastReportedRef.current = null;
    }

    let cancelled = false;
    let tries = 0;
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    const after = (ms: number, fn: () => void) => {
      const id = setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
    };

    const measure = () => {
      const node = get(stepId)?.current;
      if (!node || cancelled) return;
      node.measureInWindow((x, y, width, height) => {
        if (cancelled) return;
        if (width <= 0 || height <= 0) {
          if (tries < MEASURE_RETRIES) {
            tries += 1;
            after(MEASURE_RETRY_MS, measure);
          }
          return;
        }
        const place = (originX: number, originY: number) => {
          if (cancelled) return;
          setMeasured({ id: stepId, x: x - originX, y: y - originY, width, height });
        };
        const placeHole = () => {
          const root = rootRef.current;
          if (!root) {
            place(0, 0);
            return;
          }
          root.measureInWindow((originX, originY) => place(originX, originY));
        };
        const scroll = scrollRef?.current;
        const host = scroll?.getNativeScrollRef() ?? null;
        if (!scroll || !host || scrollAttempts.current >= MAX_SCROLL_ATTEMPTS) {
          placeHole();
          return;
        }
        host.measureInWindow((_sx, sy, _sw, sh) => {
          if (cancelled) return;
          const delta = scrollDelta(y, height, sy, sh);
          if (sh <= 0 || Math.abs(delta) < 1) {
            placeHole();
            return;
          }
          const live = contentOffsetY !== undefined ? contentOffsetRef.current : null;
          let base = live ?? offsetYRef.current;
          if (scrollAttempts.current > 0) {
            const movedBy = anchorWindowYRef.current == null ? 0 : anchorWindowYRef.current - y;
            const liveMoved =
              live != null && lastReportedRef.current != null && Math.abs(live - lastReportedRef.current) >= 1;
            if (liveMoved) {
              base = live;
            } else if (Math.abs(movedBy) >= 1) {
              base = (lastReportedRef.current ?? 0) + movedBy;
            } else {
              extraWaits.current += 1;
              if (extraWaits.current > 2) {
                placeHole();
                return;
              }
              after(REMEASURE_MS, measure);
              return;
            }
          }
          const nextY = Math.max(0, base + delta);
          scrollAttempts.current += 1;
          extraWaits.current = 0;
          lastReportedRef.current = base;
          anchorWindowYRef.current = y;
          if (contentOffsetY === undefined) offsetYRef.current = nextY;
          scroll.scrollTo({ y: nextY, animated: true });
          after(REMEASURE_MS, measure);
        });
      });
    };

    const raf = requestAnimationFrame(measure);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
    // contentOffsetY is read from contentOffsetRef. Restarting on each scroll tick
    // would cancel the follow-up measure and stack deltas.
  }, [visible, stepId, version, get, window.height, scrollRef]);

  useEffect(() => {
    if (!visible || !stepId || measured?.id === stepId) {
      setFallback(false);
      return undefined;
    }
    const id = setTimeout(() => setFallback(true), CARD_FALLBACK_MS);
    return () => clearTimeout(id);
  }, [visible, stepId, measured?.id]);

  const onFrame = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setFrame((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
  };

  const onCard = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    setCardHeight((prev) => (Math.abs(prev - height) < 1 ? prev : height));
  };

  const hole =
    measured != null && measured.id === stepId ? withPad(measured, CUTOUT_PAD) : null;
  const showCard = step != null && (hole != null || fallback);
  const isLast = stepCount > 0 && stepIndex >= stepCount - 1;
  const edge = tooltipEdge(hole, frame.height, insets.top, insets.bottom, cardHeight);
  const path =
    hole && frame.width > 0 && frame.height > 0
      ? scrimPath(frame.width, frame.height, hole)
      : '';

  return (
    <Modal
      transparent
      visible={open}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onSkip}
    >
      {open && step ? (
        <View
          ref={rootRef}
          collapsable={false}
          accessibilityViewIsModal
          onLayout={onFrame}
          style={[styles.fill, path ? null : styles.dim]}
        >
          {path ? (
            <Svg
              pointerEvents="none"
              width={frame.width}
              height={frame.height}
              style={StyleSheet.absoluteFill}
            >
              <Path d={path} fill={overlay.scrim} fillRule="evenodd" />
            </Svg>
          ) : null}
          <Pressable
            accessible={false}
            accessibilityRole="none"
            importantForAccessibility="no"
            android_ripple={null}
            style={[StyleSheet.absoluteFill, styles.scrimHit]}
            onPress={() => undefined}
          />
          {hole ? (
            <Pressable
              accessible={false}
              accessibilityRole="none"
              importantForAccessibility="no"
              android_ripple={null}
              onPress={() => undefined}
              style={[
                styles.hole,
                { left: hole.x, top: hole.y, width: hole.width, height: hole.height },
              ]}
            />
          ) : null}
          {showCard ? (
            <View accessibilityLiveRegion="polite" onLayout={onCard} style={[styles.card, edge]}>
              <Text style={styles.body}>{step.body}</Text>
              <View style={styles.actions}>
                <Button label="Skip tour" variant="ghost" onPress={onSkip} />
                <Button label={isLast ? 'Done' : 'Next'} onPress={onNext} />
              </View>
            </View>
          ) : null}
        </View>
      ) : null}
    </Modal>
  );
}

function withPad(rect: Rect, pad: number): Rect {
  return {
    x: rect.x - pad,
    y: rect.y - pad,
    width: rect.width + pad * 2,
    height: rect.height + pad * 2,
  };
}

/**
 * How far the list must scroll so the anchor sits in the band under the chrome
 * and above the card. A target taller than that band aligns to the top, so the
 * card can sit on the safe-area bottom instead of under a hole that fills it.
 * Positive moves content up.
 */
export function scrollDelta(
  targetY: number,
  targetHeight: number,
  viewY: number,
  viewHeight: number,
): number {
  if (viewHeight <= 0) return 0;
  const topLimit = viewY + SCROLL_TOP_MARGIN;
  const bottomLimit = viewY + viewHeight - SCROLL_BOTTOM_MARGIN;
  const band = bottomLimit - topLimit;
  if (band <= 0) return 0;
  if (targetHeight >= band) return targetY - topLimit;
  if (targetY < topLimit) return targetY - topLimit;
  if (targetY + targetHeight > bottomLimit) return targetY + targetHeight - bottomLimit;
  return 0;
}

/**
 * Keep the whole card inside the safe area. Prefer below the hole, then above
 * it. If neither side fits, pin the action row to the bottom inset.
 */
export function tooltipEdge(
  hole: Rect | null,
  frameHeight: number,
  insetTop: number,
  insetBottom: number,
  cardHeight = 0,
): TooltipEdge {
  const padTop = insetTop + spacing.sm;
  const padBottom = insetBottom + spacing.sm;
  if (!hole || frameHeight <= 0) {
    return { bottom: insetBottom + spacing.lg };
  }
  const card = cardHeight > 0 ? cardHeight : CARD_MIN;
  const maxTop = frameHeight - padBottom - card;
  const belowTop = hole.y + hole.height + TOOLTIP_GAP;
  const fitsBelow = belowTop >= padTop && belowTop <= maxTop;
  const aboveTop = hole.y - TOOLTIP_GAP - card;
  const fitsAbove = aboveTop >= padTop && aboveTop <= maxTop;
  if (fitsBelow) return { top: belowTop };
  if (fitsAbove) return { top: aboveTop };
  if (maxTop < padTop) return { bottom: padBottom };
  return { top: maxTop };
}

function scrimPath(width: number, height: number, hole: Rect): string {
  const outer = `M 0 0 H ${width} V ${height} H 0 Z`;
  return `${outer} ${roundedRectPath(hole.x, hole.y, hole.width, hole.height, radius.lg)}`;
}

function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  const right = x + w;
  const bottom = y + h;
  if (rad <= 0) {
    return `M ${x} ${y} H ${right} V ${bottom} H ${x} Z`;
  }
  return [
    `M ${x + rad} ${y}`,
    `H ${right - rad}`,
    `A ${rad} ${rad} 0 0 1 ${right} ${y + rad}`,
    `V ${bottom - rad}`,
    `A ${rad} ${rad} 0 0 1 ${right - rad} ${bottom}`,
    `H ${x + rad}`,
    `A ${rad} ${rad} 0 0 1 ${x} ${bottom - rad}`,
    `V ${y + rad}`,
    `A ${rad} ${rad} 0 0 1 ${x + rad} ${y}`,
    'Z',
  ].join(' ');
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  dim: {
    backgroundColor: overlay.scrim,
  },
  scrimHit: {
    zIndex: 0,
  },
  hole: {
    position: 'absolute',
    zIndex: 1,
    borderRadius: radius.lg,
  },
  card: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 2,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  body: {
    color: colors.ink,
    fontSize: typography.sizeMd,
    lineHeight: typography.sizeMd * 1.4,
    fontWeight: typography.weightRegular,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
