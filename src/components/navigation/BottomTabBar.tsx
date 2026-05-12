import React from 'react';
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
  CalendarDays,
  Shield,
  Users,
  Brain,
  BookOpen,
  Layers,
} from 'lucide-react-native';

const icons = {
  Dashboard: LayoutDashboard,
  Chat: MessageSquare,
  CourtReservation: Calendar,
  CareerHub: Briefcase,
  Scheduling: CalendarDays,
  Admin: Shield,
  Overview: Shield,
  Students: Users,
  RLEngine: Brain,
  Courses: BookOpen,
  Blocks: Layers,
};

// Hide CourtReservation tab (Chat is now visible but not integrated with backend)
const hiddenTabs = ['CourtReservation'];

export function BottomTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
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
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {state.routes
          .filter((route) => !hiddenTabs.includes(route.name))
          .map((route, index) => {
            const { options } = descriptors[route.key];
            const label = options.tabBarLabel || route.name;
            // Adjust isFocused calculation since we're filtering routes
            const originalIndex = state.routes.findIndex((r) => r.key === route.key);
            const isFocused = state.index === originalIndex;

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
    </View>
  );
}

const styles = StyleSheet.create({
  // Fills the space UNDER the tab bar
  wrapper: {
    backgroundColor: '#ffffff',
    paddingBottom: 15, // space below navbar
  },

  // Actual tab bar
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

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },

  label: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },

  labelFocused: {
    color: '#3b82f6',
    fontWeight: '600',
  },
});
