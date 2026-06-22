import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useTheme } from '../../contexts/ThemeContext';
import AdminDashboardScreen from './AdminDashboardScreen';
import AdminStudentsScreen from './AdminStudentsScreen';
import AdminRecommendationsScreen from './AdminRecommendationsScreen';
import AdminCourseMappingsScreen from './AdminCourseMappingsScreen';
import AdminBlocksScreen from './AdminBlocksScreen';

const TopTab = createMaterialTopTabNavigator();

export default function AdminScreen() {
  const { colors } = useTheme();

  return (
    <TopTab.Navigator
      screenOptions={{
        tabBarScrollEnabled: true,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600', textTransform: 'none' },
        tabBarItemStyle: { width: 'auto', paddingHorizontal: 12 },
        tabBarStyle: {
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarIndicatorStyle: {
          backgroundColor: colors.primary,
          height: 3,
          borderRadius: 2,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <TopTab.Screen name="Overview" component={AdminDashboardScreen} />
      <TopTab.Screen name="Students" component={AdminStudentsScreen} />
      <TopTab.Screen name="RL Engine" component={AdminRecommendationsScreen} />
      <TopTab.Screen name="Courses" component={AdminCourseMappingsScreen} />
      <TopTab.Screen name="Blocks" component={AdminBlocksScreen} />
    </TopTab.Navigator>
  );
}
