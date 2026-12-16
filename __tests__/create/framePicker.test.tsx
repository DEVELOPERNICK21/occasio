import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { loadCatalog } from '../../src/features/create/data/templateCatalog';
import { DesignFrameCard } from '../../src/features/create/ui/components/DesignFrameCard';

const catalog = loadCatalog();
const booth = catalog.find((t) => t.id === 'F04')!;
const TONE = {
  wash: '#FCEEE8',
  photo: '#E8A4A0',
  photoAlt: '#F7C9B6',
  accent: '#E8615D',
  ink: '#2A2220',
};

function render(element: React.ReactElement): TestRenderer.ReactTestRenderer {
  let renderer: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(element);
  });
  return renderer!;
}

describe('DesignFrameCard', () => {
  it('says how many photos the design holds, before any is picked, and opens on tap', () => {
    const onPress = jest.fn();
    const renderer = render(
      <DesignFrameCard
        template={booth}
        cue="Three shots and a name"
        headline="Happy Birthday"
        photoUris={[]}
        samples={[{ uri: 'sample://1' }]}
        tone={TONE}
        width={180}
        onPress={onPress}
      />,
    );
    const output = JSON.stringify(renderer.toJSON());
    expect(output).toContain('3 photos');
    // The sample stands in, so the design is seen as a card.
    expect(output).toContain('sample://1');

    const pressable = renderer.root.find(
      (node) => typeof node.props.onPress === 'function' && node.props.accessibilityRole === 'button',
    );
    act(() => pressable.props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
