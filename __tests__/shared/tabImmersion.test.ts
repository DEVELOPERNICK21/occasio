import {
  TAB_ROOT_BY_TAB,
  shouldHideTabBar,
  tabImmersionScreenOptions,
} from '../../src/shared/navigation/tabImmersion';
import { FLOATING_TAB_BAR_HEIGHT } from '../../src/shared/navigation/tabBarConstants';

describe('tabImmersion', () => {
  it('names each stack tab’s root screen', () => {
    expect(TAB_ROOT_BY_TAB).toEqual({
      CreateTab: 'CreateHome',
      InvitesTab: 'InviteHome',
      VaultTab: 'VaultList',
      HistoryTab: 'HistoryList',
    });
  });

  it('shows the bar on the root (including when child name is still undefined)', () => {
    expect(shouldHideTabBar('CreateTab', undefined)).toBe(false);
    expect(shouldHideTabBar('CreateTab', 'CreateHome')).toBe(false);
    expect(shouldHideTabBar('InvitesTab', 'InviteHome')).toBe(false);
    expect(shouldHideTabBar('VaultTab', 'VaultList')).toBe(false);
    expect(shouldHideTabBar('HistoryTab', 'HistoryList')).toBe(false);
  });

  it('hides the bar on nested screens', () => {
    expect(shouldHideTabBar('CreateTab', 'Details')).toBe(true);
    expect(shouldHideTabBar('InvitesTab', 'InviteDesign')).toBe(true);
    expect(shouldHideTabBar('VaultTab', 'PersonDetail')).toBe(true);
    expect(shouldHideTabBar('HistoryTab', 'HistoryDetail')).toBe(true);
  });

  it('builds the same hide options FloatingTabBar already understands', () => {
    expect(tabImmersionScreenOptions(true)).toEqual({
      tabBarStyle: { display: 'none' },
      sceneStyle: { paddingBottom: 0 },
    });
    expect(tabImmersionScreenOptions(false)).toEqual({
      tabBarStyle: undefined,
      sceneStyle: { paddingBottom: FLOATING_TAB_BAR_HEIGHT },
    });
  });
});
