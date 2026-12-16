import { useRef, useState } from 'react';
import {
  PanResponder,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type NativeTouchEvent,
} from 'react-native';
import { colors, radius } from '../../../../shared/theme/tokens';
import { dragFrame, zoomFrame, type PhotoFrame, type Size } from '../../domain/photoFrame';
import { FramedPhoto } from './FramedPhoto';

/** A finger that moved less than this was a tap: centre on that spot. */
const TAP_SLOP = 8;
/** One step of the screen reader's move actions, as a share of the box. */
const NUDGE = 0.1;

type Props = {
  uri: string;
  frame: PhotoFrame;
  size: Size;
  onChange: (frame: PhotoFrame) => void;
  /** True while a finger is on the photo, so the sheet behind does not scroll under it. */
  onTouching: (touching: boolean) => void;
};

type Gesture = {
  fingers: number;
  x: number;
  y: number;
  /** Between the first two fingers; 0 with one. */
  spread: number;
  travelled: number;
  most: number;
  tapX: number;
  tapY: number;
};

function reading(touches: NativeTouchEvent[]) {
  const [a, b] = touches;
  if (!a) return null;
  if (!b) return { x: a.pageX, y: a.pageY, spread: 0 };
  return {
    x: (a.pageX + b.pageX) / 2,
    y: (a.pageY + b.pageY) / 2,
    spread: Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY),
  };
}

/** The photo in the shape of its spot on the card: drag to move, pinch to zoom, tap to centre. */
export function PhotoCropBox({ uri, frame, size, onChange, onTouching }: Props) {
  const [ratio, setRatio] = useState<number | null>(null);
  // The responder is made once, so it reads what it needs from here.
  const latest = useRef({ frame, size, ratio, onChange, onTouching });
  latest.current = { frame, size, ratio, onChange, onTouching };
  const gesture = useRef<Gesture | null>(null);

  const change = (next: PhotoFrame) => {
    latest.current.frame = next;
    latest.current.onChange(next);
  };

  const drag = (dx: number, dy: number) => {
    const { frame: now, size: box, ratio: shape } = latest.current;
    if (shape) change(dragFrame(box, shape, now, dx, dy));
  };

  const finish = (tapped: boolean) => {
    const done = gesture.current;
    gesture.current = null;
    latest.current.onTouching(false);
    if (tapped && done && done.most === 1 && done.travelled < TAP_SLOP) {
      const { size: box } = latest.current;
      drag(box.width / 2 - done.tapX, box.height / 2 - done.tapY);
    }
  };

  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: (event: GestureResponderEvent) => {
        const { locationX, locationY } = event.nativeEvent;
        gesture.current = {
          fingers: 0,
          x: 0,
          y: 0,
          spread: 0,
          travelled: 0,
          most: 1,
          tapX: locationX,
          tapY: locationY,
        };
        latest.current.onTouching(true);
      },
      onPanResponderMove: (event: GestureResponderEvent) => {
        const state = gesture.current;
        const now = reading(event.nativeEvent.touches);
        if (!state || !now) return;
        const fingers = Math.min(event.nativeEvent.touches.length, 2);
        // A finger added or lifted moves the middle point: start measuring again instead of jumping.
        if (state.fingers === fingers) {
          const dx = now.x - state.x;
          const dy = now.y - state.y;
          state.travelled += Math.hypot(dx, dy);
          drag(dx, dy);
          if (now.spread > 0 && state.spread > 0 && now.spread !== state.spread) {
            const current = latest.current.frame;
            change(zoomFrame(current, current.zoom * (now.spread / state.spread)));
          }
        }
        state.fingers = fingers;
        state.most = Math.max(state.most, fingers);
        state.x = now.x;
        state.y = now.y;
        state.spread = now.spread;
      },
      onPanResponderRelease: () => finish(true),
      onPanResponderTerminate: () => finish(false),
    }),
  );

  const nudge = (event: AccessibilityActionEvent) => {
    const { size: box } = latest.current;
    const step = { x: box.width * NUDGE, y: box.height * NUDGE };
    const name = event.nativeEvent.actionName;
    if (name === 'left') drag(-step.x, 0);
    if (name === 'right') drag(step.x, 0);
    if (name === 'up') drag(0, -step.y);
    if (name === 'down') drag(0, step.y);
  };

  return (
    <View
      testID="photo-crop-box"
      accessible
      accessibilityLabel="Your photo in its spot. Drag to move it."
      accessibilityActions={[
        { name: 'left', label: 'Move left' },
        { name: 'right', label: 'Move right' },
        { name: 'up', label: 'Move up' },
        { name: 'down', label: 'Move down' },
      ]}
      onAccessibilityAction={nudge}
      style={[styles.box, size]}
      {...responder.panHandlers}
    >
      <FramedPhoto uri={uri} frame={frame} style={styles.photo} onRatio={setRatio} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
    alignSelf: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.sidebar,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
});
