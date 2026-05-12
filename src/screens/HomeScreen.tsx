import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LayoutDashboard, MessageSquare, Briefcase, User, BookOpen, TrendingUp, Award } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { TracksWidget } from '../components/Dashboard/TracksWidget';


export function HomeScreen() {
  const navigation = useNavigation();
  const { isDark, colors } = useTheme();

  const quickActions = [
    { icon: LayoutDashboard, label: 'Dashboard', screen: 'Dashboard', color: '#3b82f6' },
    { icon: MessageSquare, label: 'Chat', screen: 'Chat', color: '#8b5cf6' },
    { icon: Briefcase, label: 'Career Hub', screen: 'CareerHub', color: '#10b981' },
    { icon: User, label: 'Profile', screen: 'Profile', color: '#f59e0b' },
  ];

  const features = [
    { icon: BookOpen, title: 'Course Planning', description: 'Plan your academic journey with AI assistance' },
    { icon: TrendingUp, title: 'Progress Tracking', description: 'Monitor your academic progress in real-time' },
    { icon: Award, title: 'Career Guidance', description: 'Get personalized career recommendations' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.logo, { color: colors.text }]}>
          <Text style={[styles.logoNU, { color: colors.primary }]}>NU</Text>
          <Text style={[styles.logoPal, { color: colors.text }]}>Pal</Text>
        </Text>
        <TouchableOpacity onPress={() => (navigation as any).navigate('Profile')}>
          <User size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={[styles.heroTitle, { color: colors.text }]}>
            Your Academic Journey, <Text style={[styles.heroHighlight, { color: colors.primary }]}>Simplified</Text>
          </Text>
          <Text style={[styles.heroSubtitle, { color: colors.text }]}>
            AI-powered academic advising platform that helps you plan your courses, track your progress, and achieve your educational goals with confidence.
          </Text>
        </View>


        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.actionCard}
                  onPress={() => (navigation as any).navigate(action.screen)}
                >
                  <View style={[styles.actionIconContainer, { backgroundColor: `${action.color}15` }]}>
                    <Icon size={28} color={action.color} />
                  </View>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>



        {/* Tracks Section */}
        <TracksWidget />

        {/* Features Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Platform Features</Text>
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <View key={index} style={styles.featureCard}>
                <View style={styles.featureIconContainer}>
                  <Icon size={24} color="#3b82f6" />
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView >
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
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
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
  content: {
    flex: 1,
  },
  hero: {
    padding: 20,
    paddingTop: 32,
    paddingBottom: 24,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
    lineHeight: 36,
  },
  heroHighlight: {
    color: '#3b82f6',
  },
  heroSubtitle: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    textAlign: 'center',
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
});


