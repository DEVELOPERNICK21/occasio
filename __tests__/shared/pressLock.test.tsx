import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Button } from '../../src/shared/ui/Button';
import { ScreenHeaderAction } from '../../src/shared/ui/ScreenHeaderAction';

describe('press lock', () => {
  it('ignores a second Button press while the first async onPress is pending', async () => {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const onPress = jest.fn(() => pending);
    let renderer!: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(<Button label="Go" onPress={onPress} />);
    });
    const pressable = renderer.root.findByProps({ accessibilityRole: 'button' });
    await act(async () => {
      pressable.props.onPress();
    });
    await act(async () => {
      pressable.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);
    await act(async () => {
      release();
    });
  });

  it('ignores a second ScreenHeaderAction press while the first async onPress is pending', async () => {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const onPress = jest.fn(() => pending);
    let renderer!: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(<ScreenHeaderAction label="Next" onPress={onPress} />);
    });
    const pressable = renderer.root.findByProps({ accessibilityRole: 'button' });
    await act(async () => {
      pressable.props.onPress();
    });
    await act(async () => {
      pressable.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);
    await act(async () => {
      release();
    });
  });
});
