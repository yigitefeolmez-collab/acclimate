import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DisclaimerModal } from './src/components/DisclaimerModal';
import { AppProvider, useApp } from './src/context/AppContext';
import { UI_TEXT } from './src/i18n/translations';
import { AiCoachScreen } from './src/screens/AiCoachScreen';
import { CheckInScreen } from './src/screens/CheckInScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { RoutineScreen } from './src/screens/RoutineScreen';
import { colors } from './src/theme/colors';

const Tab = createBottomTabNavigator();

const ALPINE_NAV_THEME = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.primary,
  },
};

function MainNavigator() {
  const { isHydrated, settings, acceptDisclaimer, updateSettings } = useApp();

  if (!isHydrated) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const t = UI_TEXT[settings.language];

  return (
    <>
      <DisclaimerModal
        visible={!settings.disclaimerAcceptedAt}
        language={settings.language}
        onToggleLanguage={(language) => updateSettings({ language })}
        onAccept={acceptDisclaimer}
      />

      <NavigationContainer theme={ALPINE_NAV_THEME}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: {
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
              borderBottomWidth: 1,
            },
            headerTitleStyle: {
              color: colors.text,
              fontWeight: '800',
              fontSize: 17,
            },
            tabBarStyle: {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              borderTopWidth: 1,
              height: 62,
              paddingBottom: 6,
              paddingTop: 6,
            },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '700',
            },
            tabBarIcon: ({ color, size, focused }) => {
              let iconName: keyof typeof Ionicons.glyphMap = 'compass';
              if (route.name === 'Dashboard') {
                iconName = focused ? 'analytics' : 'analytics-outline';
              } else if (route.name === 'CheckIn') {
                iconName = focused ? 'pulse' : 'pulse-outline';
              } else if (route.name === 'Routine') {
                iconName = focused ? 'bed' : 'bed-outline';
              } else if (route.name === 'AiCoach') {
                iconName = focused ? 'sparkles' : 'sparkles-outline';
              } else if (route.name === 'Profile') {
                iconName = focused ? 'person' : 'person-outline';
              }
              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{ title: `AccliMate · ${t.tabs.dashboard}`, tabBarLabel: t.tabs.dashboard }}
          />
          <Tab.Screen
            name="CheckIn"
            component={CheckInScreen}
            options={{ title: t.tabs.checkin, tabBarLabel: t.tabs.checkin }}
          />
          <Tab.Screen
            name="Routine"
            component={RoutineScreen}
            options={{ title: t.tabs.routine, tabBarLabel: t.tabs.routine }}
          />
          <Tab.Screen
            name="AiCoach"
            component={AiCoachScreen}
            options={{ title: t.tabs.ai, tabBarLabel: t.tabs.ai }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: t.tabs.profile, tabBarLabel: t.tabs.profile }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppProvider>
        <MainNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}
