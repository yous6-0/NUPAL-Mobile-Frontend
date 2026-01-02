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
      <Tab.Screen
        name="CourtReservation"
        component={CourtReservationScreen}
        options={{ tabBarLabel: 'Courts' }}
      />
      <Tab.Screen
        name="CareerHub"
        component={CareerHubScreen}
        options={{ tabBarLabel: 'Career Hub' }}
      />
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
};


export function AppNavigator() {
  const { user, loading, hasSeenWelcome } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <NavigationContainer>
      {user ? (
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Main" component={MainTabs} />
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
          initialRouteName={hasSeenWelcome ? 'Landing' : 'WelcomeFlow'}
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


