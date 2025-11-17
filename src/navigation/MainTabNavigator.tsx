import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
} from 'react-native';
import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from '@react-navigation/bottom-tabs';

import MapScreen from '../screens/MapScreen';
import LocationsListScreen from '../screens/LocationsListScreen';
import FavoriteLocationsScreen from '../screens/FavoriteLocationsScreen';
import AchievementsScreen from '../screens/AchievementsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const ICON_MAP = require('../assets/tab_map.png');
const ICON_MAP_ACTIVE = require('../assets/tab_map_active.png');

const ICON_LIST = require('../assets/tab_list.png');
const ICON_LIST_ACTIVE = require('../assets/tab_list_active.png');

const ICON_PIN = require('../assets/tab_pin.png');
const ICON_PIN_ACTIVE = require('../assets/tab_pin_active.png');

const ICON_TROPHY = require('../assets/tab_trophy.png');
const ICON_TROPHY_ACTIVE = require('../assets/tab_trophy_active.png');

const ICON_SETTINGS = require('../assets/tab_settings.png');
const ICON_SETTINGS_ACTIVE = require('../assets/tab_settings_active.png');

export type MainTabParamList = {
  Map: undefined;
  LocationsList: undefined;
  FavoriteLocations: undefined;
  Achievements: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  return (
    <View pointerEvents="box-none" style={styles.tabBarWrapper}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          let iconSource: any;

          switch (route.name as keyof MainTabParamList) {
            case 'Map':
              iconSource = isFocused ? ICON_MAP_ACTIVE : ICON_MAP;
              break;
            case 'LocationsList':
              iconSource = isFocused ? ICON_LIST_ACTIVE : ICON_LIST;
              break;
            case 'FavoriteLocations':
              iconSource = isFocused ? ICON_PIN_ACTIVE : ICON_PIN;
              break;
            case 'Achievements':
              iconSource = isFocused ? ICON_TROPHY_ACTIVE : ICON_TROPHY;
              break;
            case 'Settings':
              iconSource = isFocused ? ICON_SETTINGS_ACTIVE : ICON_SETTINGS;
              break;
            default:
              iconSource = ICON_MAP;
          }

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              onPress={onPress}
              style={styles.tabButton}
              activeOpacity={0.8}
            >
              <Image source={iconSource} style={styles.tabIcon} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: { display: 'none' }, 
      }}
      tabBar={props => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="LocationsList" component={LocationsListScreen} />
      <Tab.Screen
        name="FavoriteLocations"
        component={FavoriteLocationsScreen}
      />
      <Tab.Screen name="Achievements" component={AchievementsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;

const styles = StyleSheet.create({

  tabBarWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: Platform.OS === 'ios' ? 18 : 12,
    alignItems: 'center',
  },

  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    width: 260,     
    height: 44,
    borderRadius: 22,

    backgroundColor: '#d98115ff',
    paddingHorizontal: 14,

    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
});
