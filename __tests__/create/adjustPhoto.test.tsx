import React from 'react';
import TestRenderer, { act, type ReactTestInstance } from 'react-test-renderer';

const mockDraftContext = jest.fn();
jest.mock('../../src/features/create/application/CreateDraftContext', () => ({
  useCreateDraftContext: () => mockDraftContext(),
}));
jest.mock('../../src/shared/analytics/events', () => ({
  AnalyticsEvents: { photosAdded: 'photos_added' },
  trackEvent: jest.fn(),
}));
jest.mock('react-native-image-crop-picker', () => ({}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
  removeItem: jest.fn(async () => {}),
}));

import { Button } from '../../src/shared/ui/Button';
import { AdjustPhotoSheet } from '../../src/features/create/ui/components/AdjustPhotoSheet';
import { PhotoCropBox } from '../../src/features/create/ui/components/PhotoCropBox';
import { AddPhotosScreen } from '../../src/features/create/ui/screens/AddPhotosScreen';
import { DEFAULT_FRAME, type PhotoFrame } from '../../src/features/create/domain/photoFrame';
import { EMPTY_CREATION_DRAFT } from '../../src/features/create/domain/types';

const PHOTOS = ['file:///one.jpg', 'file:///two.jpg'];

async function render(element: React.ReactElement) {
  let renderer!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(element);
  });
  return renderer;
}

const press = async (root: ReactTestInstance, label: string) => {
  const target = root.findAll(
    (node) =>
      typeof node.props.onPress === 'function' &&
      (node.props.accessibilityLabel === label ||
        node.findAll((child) => child.children.length === 1 && child.children[0] === label).length > 0),
  )[0]!;
  await act(async () => target.props.onPress());
};

/** A photo twice as wide as it is tall, loaded into the box and the box laid out. */
async function loadPhoto(root: ReactTestInstance) {
  const box = root.findByType(PhotoCropBox);
  const image = box.findAll((node) => typeof node.props.onLoad === 'function')[0]!;
  await act(async () => image.props.onLoad({ nativeEvent: { source: { width: 2000, height: 1000 } } }));
}

async function sheet(overrides: Partial<React.ComponentProps<typeof AdjustPhotoSheet>> = {}) {
  const props = {
    photoUris: PHOTOS,
    frames: [null, null] as (PhotoFrame | null)[],
    start: 0,
    card: null,
    onDone: jest.fn(),
    onClose: jest.fn(),
    onChangePhoto: jest.fn(),
    ...overrides,
  };
  const tree = await render(<AdjustPhotoSheet {...props} />);
  return { tree, props };
}

const done = async (tree: TestRenderer.ReactTestRenderer) => {
  await act(async () => tree.root.findAllByType(Button).find((b) => b.props.label === 'Done')!.props.onPress());
};

describe('the adjust sheet', () => {
  it('zooms one photo and leaves the other alone', async () => {
    const { tree, props } = await sheet();
    await press(tree.root, 'Zoom in');
    await press(tree.root, 'Zoom in');
    await done(tree);
    expect(props.onDone).toHaveBeenCalledWith([{ ...DEFAULT_FRAME, zoom: 1.5 }, null]);
  });

  it('keeps each photo’s own change when switching between them', async () => {
    const { tree, props } = await sheet();
    await press(tree.root, 'Show whole photo');
    await press(tree.root, 'Photo 2');
    await press(tree.root, 'Zoom in');
    await done(tree);
    expect(props.onDone).toHaveBeenCalledWith([
      { ...DEFAULT_FRAME, whole: true },
      { ...DEFAULT_FRAME, zoom: 1.25 },
    ]);
  });

  it('goes back to the default on Reset', async () => {
    const { tree, props } = await sheet({ frames: [{ x: 0.9, y: 0.9, zoom: 2 }, null] });
    await press(tree.root, 'Reset');
    await done(tree);
    expect(props.onDone).toHaveBeenCalledWith([DEFAULT_FRAME, null]);
  });

  it('asks for another picture for that spot, keeping the changes', async () => {
    const { tree, props } = await sheet({ start: 1 });
    await press(tree.root, 'Zoom in');
    await press(tree.root, 'Change photo');
    expect(props.onChangePhoto).toHaveBeenCalledWith(1, [null, { ...DEFAULT_FRAME, zoom: 1.25 }]);
  });

  it('moves the photo when it is dragged', async () => {
    const { tree, props } = await sheet();
    await loadPhoto(tree.root);
    const box = tree.root.findAll((node) => node.props.testID === 'photo-crop-box' && node.props.onResponderMove)[0]!;
    const event = (pageX: number) => ({
      nativeEvent: { touches: [{ pageX, pageY: 100 }], locationX: 50, locationY: 50 },
      // What React Native's responder system keeps about each finger; PanResponder reads it.
      touchHistory: {
        touchBank: [
          {
            touchActive: true,
            currentPageX: pageX,
            currentPageY: 100,
            previousPageX: pageX,
            previousPageY: 100,
            currentTimeStamp: pageX,
          },
        ],
        numberActiveTouches: 1,
        indexOfSingleActiveTouch: 0,
        mostRecentTimeStamp: pageX,
      },
    });
    await act(async () => {
      box.props.onResponderGrant(event(100));
      box.props.onResponderMove(event(100));
      box.props.onResponderMove(event(160));
      box.props.onResponderRelease(event(160));
    });
    await done(tree);
    const moved = jest.mocked(props.onDone).mock.calls[0]![0][0] as PhotoFrame;
    // Dragged to the right, so more of the left of the photo is in the middle now.
    expect(moved.x).toBeLessThan(0.5);
    expect(moved.y).toBe(DEFAULT_FRAME.y);
  });
});

describe('the photos step', () => {
  it('opens the sheet when a photo is tapped', async () => {
    mockDraftContext.mockReturnValue({
      draft: { ...EMPTY_CREATION_DRAFT, templateType: 'birthday', templateId: 'B10', photoUris: PHOTOS },
      setPhotoUris: jest.fn(),
      setPhotoFrames: jest.fn(),
    });
    const tree = await render(
      <AddPhotosScreen
        navigation={{ navigate: jest.fn(), goBack: jest.fn() } as never}
        route={{ key: 'k', name: 'AddPhotos' } as never}
      />,
    );
    expect(tree.root.findAllByType(AdjustPhotoSheet)).toHaveLength(0);
    await press(tree.root, 'Adjust photo 2');
    const opened = tree.root.findByType(AdjustPhotoSheet);
    expect(opened.props.start).toBe(1);
    expect(opened.props.card.definition.id).toBe('B10');
  });
});
