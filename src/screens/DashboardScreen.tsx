import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  User,
  BookOpen,
  TrendingUp,
  Award,
  Calendar,
  Clock,
  ArrowLeft,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Brain } from 'lucide-react-native';


export function DashboardScreen() {
  const { colors } = useTheme();
  const [showSchedule, setShowSchedule] = useState(false);
  const animationValue = useRef(new Animated.Value(0)).current;

  type DashboardScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Main' //main screen
>;

  const navigation = useNavigation<DashboardScreenNavigationProp>();



  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const courses = [
    { id: '1', title: 'Math 101', description: 'Algebra and Calculus', time: '9:00 AM' },
    { id: '2', title: 'History 201', description: 'World History Overview', time: '11:00 AM' },
    { id: '3', title: 'Physics 301', description: 'Mechanics and Thermodynamics', time: '2:00 PM' },
  ];

  useEffect(() => {
    Animated.timing(animationValue, {
      toValue: showSchedule ? 1 : 0,
      duration: 300,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start();
  }, [showSchedule]);

  const cardData = [
    {
      title: 'General Track',
      description: 'Comprehensive CS foundations including algorithms, networks, and theory.',
      buttonText: 'Explore Full Roadmap',
    },
    {
      title: 'Media Informatics',
      description: 'Focus on 3D graphics, computer vision, and interactive multimedia systems.',
      buttonText: 'Explore Full Roadmap',
    },
    {
      title: 'Big Data',
      description: 'Specialize in data mining, parallel computing, and intelligent systems.',
      buttonText: 'Explore Full Roadmap',
    },
  ];

  const stats = [
    { icon: BookOpen, label: 'Courses', value: '12', color: '#3b82f6' },
    { icon: TrendingUp, label: 'Progress', value: '78%', color: '#10b981' },
    { icon: Award, label: 'GPA', value: '3.8', color: '#f59e0b' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>
          <Text style={[styles.logoNU, { color: colors.primary }]}>NU</Text>
          <Text style={[styles.logoPal, { color: colors.text }]}>Pal</Text>
        </Text>

        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <User size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Welcome */}
        <View style={[styles.welcomeCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.welcomeTitle, { color: colors.text }]}>Welcome Back! 👋</Text>
          <Text style={[styles.welcomeText, { color: colors.text }]}>
            Ready to continue your academic journey?
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <View key={index} style={[styles.statCard, { backgroundColor: colors.card }]}>
                <View style={[styles.statIcon, { backgroundColor: `${stat.color}15` }]}>
                  <Icon size={24} color={stat.color} />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.text }]}>{stat.label}</Text>
              </View>
            );
          })}
        </View>

        {/* Cards */}
        <View style={styles.cardsSection}>
          {cardData.map((card, index) => (
            <View key={index} style={[styles.card, { backgroundColor: colors.card }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{card.title}</Text>
              <Text style={[styles.cardDescription, { color: colors.text }]}>
                {card.description}
              </Text>
              <TouchableOpacity style={styles.cardButton}>
                <Text style={styles.cardButtonText}>{card.buttonText}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.actionText, { color: colors.text, fontSize: 18 }]}>
            Quick Action
          </Text>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card }]}
            onPress={() => setShowSchedule(true)}
          >
            <Calendar size={20} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.text }]}>View Schedule</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card }]}
            onPress={() => navigation.navigate('AcademicPlan')}
          >
            <BookOpen size={20} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.text }]}>
              View Academic Plan
            </Text>
          </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: colors.card }]}
              onPress={() => navigation.navigate('StudentMindMap')}
            >
              <Brain size={20} color= "#8b5cf6" />
              <Text style={[styles.actionText, { color: colors.text }]}>
                Academic Mind Map
              </Text>
            </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Schedule Modal (UNCHANGED) */}
      <Modal visible={showSchedule} transparent animationType="none">
        <Animated.View
          style={{
            flex: 1,
            backgroundColor: colors.background,
            transform: [
              {
                translateY: animationValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [800, 0],
                }),
              },
            ],
          }}
        >
          <View style={{ flex: 1, padding: 20, marginTop:18 }}>
            <TouchableOpacity onPress={() => setShowSchedule(false)} style={{ padding: 12 }}>
              <ArrowLeft size={24} color={colors.primary} />
            </TouchableOpacity>

            <Text
              style={{
                color: colors.text,
                fontSize: 25,
                fontWeight: '600',
                textAlign: 'center',
                marginBottom: 16,
              }}
            >
              {dayName}
            </Text>

            <ScrollView contentContainerStyle={{ gap: 12 }}>
              {courses.map(course => (
                <View
                  key={course.id}
                  style={{
                    backgroundColor: colors.card,
                    padding: 16,
                    borderRadius: 12,
                    marginTop: 20,
                  }}
                >
                  <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>
                    {course.title}
                  </Text>
                  <Text style={{ fontSize: 16, color: colors.text }}>
                    {course.description}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Clock size={16} color={colors.primary} />
                    <Text style={{ color: colors.primary }}>{course.time}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'transparent', // fully transparent
    borderBottomWidth: 0,           // remove bottom border
    shadowColor: 'transparent',     // remove shadow
    elevation: 0,                   // remove elevation on Android
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  logoNU: {
    color: '#2F80ED',
  },
  logoPal: {
    color: '#0F172A',
  },
    actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  cardsSection: {
    marginTop: 24,
    marginHorizontal: 16,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 16,
  },
  cardButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    alignItems: 'center',
  },
  cardButtonText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  welcomeCard: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 15,
    color: '#64748b',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
});
