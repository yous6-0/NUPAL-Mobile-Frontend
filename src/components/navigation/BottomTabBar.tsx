import React from 'react';
<<<<<<< HEAD
import { View, Text, TouchableOpacity, StyleSheet, Keyboard, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LayoutDashboard, MessageSquare, Briefcase, Calendar } from 'lucide-react-native';
=======
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  Platform,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import {
  LayoutDashboard,
  MessageSquare,
  Briefcase,
  Calendar,
} from 'lucide-react-native';
>>>>>>> feature/welcome-flow

const icons = {
  Dashboard: LayoutDashboard,
  Chat: MessageSquare,
  CourtReservation: Calendar,
  CareerHub: Briefcase,
};

<<<<<<< HEAD
export function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
=======
export function BottomTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
>>>>>>> feature/welcome-flow
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    const showSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setVisible(false)
    );
    const hideSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setVisible(true)
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  if (!visible) {
    return null;
  }

  return (
<<<<<<< HEAD
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || route.name;
        const isFocused = state.index === index;

        const Icon = icons[route.name as keyof typeof icons];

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

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : { selected: false }}
            accessibilityLabel={options.tabBarAccessibilityLabel || String(label)}
            onPress={onPress}
            style={styles.tab}
          >
            {Icon && (
              <Icon
                size={24}
                color={isFocused ? '#3b82f6' : '#64748b'}
                strokeWidth={isFocused ? 2.5 : 2}
              />
            )}
            <View style={{ height: 4 }} />
            <Text
              style={[
                styles.label,
                isFocused && styles.labelFocused,
              ]}
            >
              {String(label)}
            </Text>
          </TouchableOpacity>
        );
      })}
=======
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel || route.name;
          const isFocused = state.index === index;

          const Icon = icons[route.name as keyof typeof icons];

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

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={
                isFocused ? { selected: true } : { selected: false }
              }
              accessibilityLabel={
                options.tabBarAccessibilityLabel || String(label)
              }
              onPress={onPress}
              style={styles.tab}
            >
              {Icon && (
                <Icon
                  size={24}
                  color={isFocused ? '#3b82f6' : '#64748b'}
                  strokeWidth={isFocused ? 2.5 : 2}
                />
              )}
              <View style={{ height: 4 }} />
              <Text
                style={[
                  styles.label,
                  isFocused && styles.labelFocused,
                ]}
              >
                {String(label)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
>>>>>>> feature/welcome-flow
    </View>
  );
}

const styles = StyleSheet.create({
<<<<<<< HEAD
=======
  // Fills the space UNDER the tab bar
  wrapper: {
    backgroundColor: '#ffffff',
    paddingBottom: 15, // space below navbar
  },

  // Actual tab bar
>>>>>>> feature/welcome-flow
  container: {
    flexDirection: 'row',
    height: 70,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    paddingBottom: 8,
  },
<<<<<<< HEAD
=======

>>>>>>> feature/welcome-flow
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
<<<<<<< HEAD
=======

>>>>>>> feature/welcome-flow
  label: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
<<<<<<< HEAD
=======

>>>>>>> feature/welcome-flow
  labelFocused: {
    color: '#3b82f6',
    fontWeight: '600',
  },
});
<<<<<<< HEAD


=======
>>>>>>> feature/welcome-flow
