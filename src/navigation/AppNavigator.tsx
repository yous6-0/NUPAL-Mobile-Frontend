import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DashboardScreen } from '../screens/DashboardScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { CareerHubScreen } from '../screens/CareerHubScreen';
import { CourtReservationScreen } from '../screens/CourtReservationScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { ContactScreen } from '../screens/ContactScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { LandingScreen } from '../screens/LandingScreen';
import { WelcomeFlowScreen } from '../screens/WelcomeFlowScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useAuth } from '../auth/AuthContext';
import { BottomTabBar } from '../components/navigation/BottomTabBar';
import AcademicPlanScreen from '../screens/AcademicPlanScreen';
import StudentMindMap from '../screens/StudentMindMap';
import { SchedulingScreen } from '../screens/SchedulingScreen';
import AdminDashboardScreen from '../screens/Admin/AdminDashboardScreen';
import AdminStudentsScreen from '../screens/Admin/AdminStudentsScreen';
import AdminRecommendationsScreen from '../screens/Admin/AdminRecommendationsScreen';
import AdminCourseMappingsScreen from '../screens/Admin/AdminCourseMappingsScreen';
import AdminBlocksScreen from '../screens/Admin/AdminBlocksScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName="Dashboard"
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarLabel: 'Dashboard' }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{ tabBarLabel: 'Chatbot' }}
      />
      {/* CourtReservation hidden for now - will be implemented in grad 2 */}
      {/* <Tab.Screen
        name="CourtReservation"
        component={CourtReservationScreen}
        options={{ tabBarLabel: 'Courts' }}
      /> */}
      <Tab.Screen
        name="CareerHub"
        component={CareerHubScreen}
        options={{ tabBarLabel: 'Career Hub' }}
      />
      <Tab.Screen
        name="Scheduling"
        component={SchedulingScreen}
        options={{ tabBarLabel: 'Schedule' }}
      />
    </Tab.Navigator>
  );
}

function AdminTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName="Overview"
    >
      <Tab.Screen name="Overview" component={AdminDashboardScreen} options={{ tabBarLabel: 'Overview' }} />
      <Tab.Screen name="Students" component={AdminStudentsScreen} options={{ tabBarLabel: 'Students' }} />
      <Tab.Screen name="RLEngine" component={AdminRecommendationsScreen} options={{ tabBarLabel: 'RL Engine' }} />
      <Tab.Screen name="Courses" component={AdminCourseMappingsScreen} options={{ tabBarLabel: 'Courses' }} />
      <Tab.Screen name="Blocks" component={AdminBlocksScreen} options={{ tabBarLabel: 'Blocks' }} />
    </Tab.Navigator>
  );
}

export type RootStackParamList = {
  AcademicPlan: undefined;
  Main: undefined;
  Profile: undefined;
  About: undefined;
  Contact: undefined;
  Login: undefined;
  Landing: undefined;
  WelcomeFlow: undefined;
  StudentMindMap: undefined;
  Scheduling: undefined;
};


export function AppNavigator() {
  const { user, loading, hasSeenWelcome, isAdmin } = useAuth();

  if (loading) {
    return null;
  }

  console.log('[AppNavigator] State:', { user: !!user, loading, hasSeenWelcome });

  return (
    <NavigationContainer>
      {user ? (
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
          initialRouteName="Main"
        >
          <Stack.Screen name="Main" component={isAdmin ? AdminTabs : MainTabs} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="About" component={AboutScreen} />
          <Stack.Screen name="Contact" component={ContactScreen} />
          <Stack.Screen name="AcademicPlan" component={AcademicPlanScreen} options={{ headerShown: false }} />
          <Stack.Screen name="StudentMindMap" component={StudentMindMap} options={{ headerShown: false }} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
          initialRouteName='WelcomeFlow'
        >
          <Stack.Screen name="WelcomeFlow" component={WelcomeFlowScreen} />
          <Stack.Screen name="Landing" component={LandingScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="About" component={AboutScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
