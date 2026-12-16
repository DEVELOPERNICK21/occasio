import { useEffect, useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import { useTourRegistry } from './TourRegistry';

type Props = {
  id: string;
  children: ReactNode;
};

/**
 * Marks a view the spotlight can measure. `collapsable={false}` keeps the
 * wrapper in the native tree so Android can measure it.
 */
export function TourAnchor({ id, children }: Props) {
  const ref = useRef<View>(null);
  const { register, unregister } = useTourRegistry();

  useEffect(() => {
    register(id, ref);
    return () => unregister(id);
  }, [id, register, unregister]);

  return (
    <View ref={ref} collapsable={false} pointerEvents="box-none">
      {children}
    </View>
  );
}
