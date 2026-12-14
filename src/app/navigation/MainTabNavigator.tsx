import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useMemo } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { CreateDraftProvider } from '../../features/create/application/CreateDraftContext';
import { useAuth } from '../../features/auth/application/useAuth';
import { AccountTab } from './AccountTab';
import { useVaultPeople } from '../../features/vault/application/useVaultPeople';
import { countComingUp } from '../../features/vault/domain/vaultOccasion';
import { OnboardingHandoff } from '../../features/onboarding/ui/components/OnboardingHandoff';
import { WidgetHost } from '../../features/widgets/ui/WidgetHost';
import { CreateNavigator } from './CreateNavigator';
import { HistoryNavigator } from './HistoryNavigator';
import { InvitesNavigator } from './InvitesNavigator';
import { VaultNavigator } from './VaultNavigator';
import {
  shouldHideTabBar,
  tabImmersionScreenOptions,
  type ImmersiveTabName,
} from '../../shared/navigation/tabImmersion';
import type { MainTabParamList } from '../../shared/navigation/types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function immersionOptions(
  tabName: ImmersiveTabName,
  route: RouteProp<MainTabParamList, ImmersiveTabName>,
) {
  const focused = getFocusedRouteNameFromRoute(route);
  return tabImmersionScreenOptions(shouldHideTabBar(tabName, focused));
}

function renderFloatingTabBar(props: BottomTabBarProps) {
  const { FloatingTabBar } = require('../../shared/navigation/FloatingTabBar') as typeof import('../../shared/navigation/FloatingTabBar');
  return <FloatingTabBar {...props} />;
}

export function MainTabNavigator() {
  const { isSignedIn } = useAuth();
  const { people } = useVaultPeople(isSignedIn);
  // A small badge on Vault while someone's day is within the week.
  const comingUp = useMemo(() => countComingUp(people), [people]);

  return (
    <CreateDraftProvider>
      <WidgetHost />
      <OnboardingHandoff />
      <Tab.Navigator
        tabBar={renderFloatingTabBar}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tab.Screen
          name="CreateTab"
          component={CreateNavigator}
          options={({ route }) => immersionOptions('CreateTab', route)}
          listeners={({ navigation }) => ({
            tabPress: () => {
              const tabsState = navigation.getState();
              const createRoute = tabsState.routes.find((r) => r.name === 'CreateTab');
              const stackIndex =
                createRoute?.state && 'index' in createRoute.state
                  ? (createRoute.state.index ?? 0)
                  : 0;
              if (stackIndex > 0) {
                navigation.navigate('CreateTab', { screen: 'CreateHome' });
              }
            },
          })}
        />
        <Tab.Screen
          name="InvitesTab"
          component={InvitesNavigator}
          options={({ route }) => immersionOptions('InvitesTab', route)}
        />
        <Tab.Screen
          name="VaultTab"
          component={VaultNavigator}
          options={({ route }) => ({
            ...immersionOptions('VaultTab', route),
            tabBarBadge: comingUp > 0 ? comingUp : undefined,
          })}
        />
        <Tab.Screen
          name="HistoryTab"
          component={HistoryNavigator}
          options={({ route }) => immersionOptions('HistoryTab', route)}
        />
        <Tab.Screen name="AccountTab" component={AccountTab} />
      </Tab.Navigator>
    </CreateDraftProvider>
  );
}
