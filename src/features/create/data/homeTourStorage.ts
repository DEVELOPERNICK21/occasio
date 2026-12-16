import AsyncStorage from '@react-native-async-storage/async-storage';
import { EMPTY_HOME_TOUR_STATE, type HomeTourState } from '../domain/homeTour';

export const HOME_TOUR_STORAGE_KEY = 'occasio.homeTour.v1';

function parse(raw: string | null): HomeTourState {
  if (!raw) return EMPTY_HOME_TOUR_STATE;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    const out: HomeTourState = {};
    if (value.wish === 'done') out.wish = 'done';
    if (value.invites === 'done') out.invites = 'done';
    return out;
  } catch {
    return EMPTY_HOME_TOUR_STATE;
  }
}

export async function readHomeTourState(): Promise<HomeTourState> {
  return parse(await AsyncStorage.getItem(HOME_TOUR_STORAGE_KEY));
}

export async function writeHomeTourState(state: HomeTourState): Promise<void> {
  await AsyncStorage.setItem(HOME_TOUR_STORAGE_KEY, JSON.stringify(state));
}
