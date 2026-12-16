import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  HOME_TOUR_STORAGE_KEY,
  readHomeTourState,
  writeHomeTourState,
} from '../../src/features/create/data/homeTourStorage';
import { EMPTY_HOME_TOUR_STATE, markTourDone } from '../../src/features/create/domain/homeTour';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('homeTourStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('returns empty state when nothing stored', async () => {
    await expect(readHomeTourState()).resolves.toEqual(EMPTY_HOME_TOUR_STATE);
  });

  it('round-trips wish done without inventing invites', async () => {
    await writeHomeTourState(markTourDone(EMPTY_HOME_TOUR_STATE, 'wish'));
    const raw = await AsyncStorage.getItem(HOME_TOUR_STORAGE_KEY);
    expect(raw).toContain('wish');
    await expect(readHomeTourState()).resolves.toEqual({ wish: 'done' });
  });

  it('ignores corrupt JSON', async () => {
    await AsyncStorage.setItem(HOME_TOUR_STORAGE_KEY, '{not-json');
    await expect(readHomeTourState()).resolves.toEqual(EMPTY_HOME_TOUR_STATE);
  });
});
