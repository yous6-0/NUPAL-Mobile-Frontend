import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  User,
  BookOpen,
  TrendingUp,
  Award,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TracksWidget } from '../components/Dashboard/TracksWidget';
import { AcademicPlanWidget } from '../components/Dashboard/AcademicPlanWidget';
import { PersonalMapCard } from '../components/Dashboard/PersonalMapCard';
import { GPAProgressChart } from '../components/GPAProgressChart';
import { ClipboardList, ChevronRight } from 'lucide-react-native';


export function DashboardScreen() {
  const { colors } = useTheme();
  const { user, refreshStudentData } = useAuth();
  const [loading, setLoading] = useState(true);

  type DashboardScreenNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    'Main' //main screen
  >;

  const navigation = useNavigation<DashboardScreenNavigationProp>();

  // Fetch student data on mount
  useEffect(() => {
    const loadData = async () => {
      if (user?.id) {
        setLoading(true);
        try {
          await refreshStudentData();
        } catch (error) {
          console.error('Failed to load student data:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    loadData();
  }, [user?.id]);

  // Calculate stats from student data
  const studentData = user?.studentData;
  const totalCourses = studentData?.Education?.Semesters?.reduce(
    (sum, semester) => sum + (semester.Courses?.length || 0),
    0
  ) || 0;

  const latestSemester = studentData?.Education?.Semesters?.[studentData.Education.Semesters.length - 1];
  const currentGPA = latestSemester?.CumulativeGpa || 0;
  const latestSemesterGPA = latestSemester?.SemesterGpa || 0;
  const progressPercentage = studentData?.Education?.NumSemesters
    ? Math.round((studentData.Education.NumSemesters / 8) * 100) // Assuming 8 semesters total
    : 0;


  const stats = [
    { icon: Award, label: 'Overall GPA', value: currentGPA.toFixed(2), color: '#10b981' },
    { icon: TrendingUp, label: 'Latest Semester', value: latestSemesterGPA.toFixed(2), color: '#3b82f6' },
    { icon: BookOpen, label: 'Total Courses', value: totalCourses.toString(), color: '#f59e0b' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>
          <Text style={[styles.logoNU, { color: colors.primary }]}>NU</Text>
          <Text style={[styles.logoPal, { color: colors.text }]}>Pal</Text>
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Profile')}
          style={[styles.profileButton, { backgroundColor: colors.primary + '20' }]}
        >
          <Text style={[styles.profileInitial, { color: colors.primary }]}>
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Welcome */}
          <View style={[styles.welcomeCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.welcomeTitle, { color: colors.text }]}>
              Welcome Back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! 👋
            </Text>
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

          {/* 1. Academic Journey Horizontal Card */}
          <PersonalMapCard />

          {/* 2. GPA Progress Chart */}
          {studentData?.Education?.Semesters && studentData.Education.Semesters.length > 0 && (
            <View style={[styles.chartSection, { backgroundColor: colors.card }]}>
              <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 16 }]}>
                GPA Progress
              </Text>
              <GPAProgressChart
                semesters={studentData.Education.Semesters.map((sem) => ({
                  term: sem.Term,
                  semesterGpa: sem.SemesterGpa,
                  cumulativeGpa: sem.CumulativeGpa,
                }))}
              />
            </View>
          )}

          {/* 3. Academic Plan Widget (Tracks Style) */}
          <AcademicPlanWidget />

          {/* 4. Specialization Tracks */}
          <View style={{ marginTop: 8 }}>
            <TracksWidget />
          </View>
        </ScrollView>
      )}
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
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: '800',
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
