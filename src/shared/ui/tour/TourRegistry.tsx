import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { View } from 'react-native';

export type TourTargetRef = RefObject<View | null>;

type TourRegistryValue = {
  register: (id: string, ref: TourTargetRef) => void;
  unregister: (id: string) => void;
  get: (id: string) => TourTargetRef | undefined;
  /** Bumps when an anchor mounts or leaves, so the spotlight can measure it. */
  version: number;
};

const TourContext = createContext<TourRegistryValue | null>(null);

/**
 * Holds anchor refs for one screen. Put the screen body and `SpotlightTour`
 * inside, as siblings.
 */
export function TourProvider({ children }: { children: ReactNode }) {
  const map = useRef(new Map<string, TourTargetRef>());
  const [version, setVersion] = useState(0);

  const register = useCallback((id: string, ref: TourTargetRef) => {
    if (map.current.get(id) === ref) return;
    map.current.set(id, ref);
    setVersion((current) => current + 1);
  }, []);

  const unregister = useCallback((id: string) => {
    if (!map.current.delete(id)) return;
    setVersion((current) => current + 1);
  }, []);

  const get = useCallback((id: string) => map.current.get(id), []);

  const value = useMemo(
    () => ({ register, unregister, get, version }),
    [register, unregister, get, version],
  );

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTourRegistry(): TourRegistryValue {
  const registry = useContext(TourContext);
  if (!registry) {
    throw new Error('useTourRegistry must be used within TourProvider');
  }
  return registry;
}
