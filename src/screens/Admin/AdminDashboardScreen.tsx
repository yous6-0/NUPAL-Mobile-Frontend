import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Users, Brain, BookOpen, Layers, TrendingUp, Shield, Settings, LogOut
} from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../auth/AuthContext';
import { adminApi } from '../../services/api/adminApi';
import type { AdminSystemStats } from '../../services/api/types/admin.types';

// ── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ title, value, subtitle, icon, accent }: {
  title: string; value: string | number; subtitle?: string;
  icon: React.ReactNode; accent: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: accent + '18' }]}>
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.statLabel, { color: colors.muted }]}>{title}</Text>
        <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
        {subtitle ? <Text style={[styles.statSub, { color: colors.muted }]}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

// ── Bar Row ─────────────────────────────────────────────────────────────────
function BarRow({ label, count, max, color }: {
  label: string; count: number; max: number; color: string;
}) {
  const { colors } = useTheme();
  const pct = max > 0 ? (count / max) * 100 : 0;
  return (
    <View style={styles.barRow}>
      <Text style={[styles.barLabel, { color: colors.muted }]} numberOfLines={1}>{label}</Text>
      <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.barCount, { color: colors.text }]}>{count}</Text>
    </View>
  );
}

export default function AdminDashboardScreen() {
  const { colors } = useTheme();
  const { logout } = useAuth();
  const [stats, setStats] = useState<AdminSystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getStats();
      setStats(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load stats');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.muted }]}>Loading dashboard…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: '#ef4444', fontSize: 16, textAlign: 'center', padding: 20 }}>❌ {error}</Text>
        <TouchableOpacity onPress={() => load()} style={[styles.retryBtn, { backgroundColor: colors.primary }]}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!stats) return null;

  const jobReady = stats.rlJobs.byStatus['Ready'] ?? 0;
  const jobFailed = stats.rlJobs.byStatus['Failed'] ?? 0;
  const jobRunning = stats.rlJobs.byStatus['Running'] ?? 0;
  const jobQueued = stats.rlJobs.byStatus['Queued'] ?? 0;
  const levelDist = stats.students.levelDistribution || {};
  const maxDist = Math.max(...Object.values(levelDist), 1);
  const schedulePercent = stats.students.total > 0
    ? Math.round(((stats.students.studentsWithSchedules || 0) / stats.students.total) * 100)
    : 0;

  const accent = colors.primary;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={[styles.headerIcon, { backgroundColor: accent + '18' }]}>
          <Shield size={20} color={accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Admin Dashboard</Text>
          <Text style={[styles.headerSub, { color: colors.muted }]}>Platform overview</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <LogOut size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={accent} />}
      >
        {/* Stat Cards */}
        <View style={styles.statsRow}>
          <StatCard title="Students" value={stats.students.total} subtitle={`Avg GPA ${stats.students.averageGpa}`}
            icon={<Users size={18} color="#3b82f6" />} accent="#3b82f6" />
          <StatCard title="Advising" value={`${schedulePercent}%`} subtitle={`${stats.students.studentsWithSchedules} ready`}
            icon={<TrendingUp size={18} color="#22c55e" />} accent="#22c55e" />
        </View>
        <View style={styles.statsRow}>
          <StatCard title="RL Jobs" value={stats.rlJobs.total} subtitle={`${jobReady} ready · ${jobFailed} failed`}
            icon={<Brain size={18} color="#a855f7" />} accent="#a855f7" />
          <StatCard title="Mappings" value={stats.courseMappings.total}
            icon={<BookOpen size={18} color="#f59e0b" />} accent="#f59e0b" />
        </View>
        <View style={styles.statsRow}>
          <StatCard title="Blocks" value={stats.schedulingBlocks.total}
            icon={<Layers size={18} color="#3b82f6" />} accent="#3b82f6" />
          <StatCard title="Semester" value={stats.activeSemester || '—'}
            icon={<Settings size={18} color="#6366f1" />} accent="#6366f1" />
        </View>

        {/* Academic Standing */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Academic Standing</Text>
          {['Freshman (0-29)', 'Sophomore (30-59)', 'Junior (60-89)', 'Senior (90+)'].map(label => (
            <BarRow key={label} label={label} count={levelDist[label] || 0} max={maxDist} color="#3b82f6" />
          ))}
        </View>

        {/* RL Job Status */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>RL Job Status</Text>
          {[
            { label: 'Ready', count: jobReady, color: '#22c55e' },
            { label: 'Running', count: jobRunning, color: '#3b82f6' },
            { label: 'Queued', count: jobQueued, color: '#f59e0b' },
            { label: 'Failed', count: jobFailed, color: '#ef4444' },
          ].map(row => (
            <BarRow key={row.label} label={row.label} count={row.count}
              max={Math.max(stats.rlJobs.total, 1)} color={row.color} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14 },
  retryBtn: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8, marginTop: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  headerIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 1 },
  logoutBtn: { padding: 8 },
  scroll: { padding: 16, paddingBottom: 32 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, borderWidth: 1 },
  statIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statLabel: { fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  statValue: { fontSize: 20, fontWeight: '700', marginTop: 2 },
  statSub: { fontSize: 11, marginTop: 2 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 16 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 14 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  barLabel: { width: 110, fontSize: 12 },
  barTrack: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barCount: { width: 28, textAlign: 'right', fontSize: 13, fontWeight: '600' },
});
