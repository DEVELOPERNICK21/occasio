import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Button } from '../../src/shared/ui/Button';
import { ScreenFooterCta } from '../../src/shared/ui/ScreenFooterCta';

const render = async (ui: React.ReactElement) => {
  let renderer!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(ui);
  });
  return renderer;
};

describe('ScreenFooterCta', () => {
  it('renders the primary button and shows the hint when provided', async () => {
    const onPress = jest.fn();
    const tree = await render(
      <ScreenFooterCta label="Next" onPress={onPress} disabled hint="Add both names" />,
    );
    const button = tree.root.findByType(Button);
    expect(button.props.label).toBe('Next');
    expect(button.props.disabled).toBe(true);
    expect(JSON.stringify(tree.toJSON())).toContain('Add both names');
  });

  it('omits the hint when none is given', async () => {
    const tree = await render(<ScreenFooterCta label="Next" onPress={() => {}} />);
    expect(JSON.stringify(tree.toJSON())).not.toContain('Add both names');
  });
});
