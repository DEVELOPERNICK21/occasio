import { FLOATING_TAB_BAR_HEIGHT } from './tabBarConstants';

/** Stack tabs that hide the floating bar when not on their root screen. Account is handled separately. */
export const TAB_ROOT_BY_TAB = {
  CreateTab: 'CreateHome',
  InvitesTab: 'InviteHome',
  VaultTab: 'VaultList',
  HistoryTab: 'HistoryList',
} as const;

export type ImmersiveTabName = keyof typeof TAB_ROOT_BY_TAB;

/**
 * Whether the floating tab bar should hide for this tab.
 * When the nested stack has not reported a focused route yet, treat it as the root.
 */
export function shouldHideTabBar(
  tabName: ImmersiveTabName,
  focusedChildRouteName: string | undefined,
): boolean {
  const root = TAB_ROOT_BY_TAB[tabName];
  const focused = focusedChildRouteName ?? root;
  return focused !== root;
}

/** Options for a tab screen: hide bar + drop reserved bottom padding when immersed. */
export function tabImmersionScreenOptions(hide: boolean): {
  tabBarStyle: { display: 'none' } | undefined;
  sceneStyle: { paddingBottom: number };
} {
  return {
    tabBarStyle: hide ? { display: 'none' } : undefined,
    sceneStyle: { paddingBottom: hide ? 0 : FLOATING_TAB_BAR_HEIGHT },
  };
}
