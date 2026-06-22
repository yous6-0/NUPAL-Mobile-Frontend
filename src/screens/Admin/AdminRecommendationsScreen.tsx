import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Brain, Trash2, RefreshCw, Play, Zap, Menu, ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { adminApi } from '../../services/api/adminApi';
import type { AdminRlJob, RlJobStatus } from '../../services/api/types/admin.types';
import { AdminDrawerModal } from '../../components/navigation/AdminDrawerModal';
import { useNavigation } from '@react-navigation/native';

const STATUS_COLORS: Record<RlJobStatus, string> = {
  Ready: '#22c55e',
  Running: '#3b82f6',
  Queued: '#f59e0b',
  Failed: '#ef4444',
};

export default function AdminRecommendationsScreen() {
  const { colors } = useTheme();
  const [jobs, setJobs] = useState<AdminRlJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [simulation, setSimulation] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const navigation = useNavigation<any>();

  const load = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    try {
      const data = await adminApi.getRlJobs();
      setJobs(data);
    } catch (e: any) {
      console.error('Failed to load RL jobs:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSyncAll = async () => {
    Alert.alert(
      'Sync All Students',
      `This will trigger RL recommendations for all students${simulation ? ' (SIMULATION)' : ''}. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sync All', style: 'destructive',
          onPress: async () => {
            setSyncing(true);
            try {
              const result = await adminApi.syncAll(simulation);
              Alert.alert('✅ Sync Complete', `Triggered ${result.triggeredJobs} jobs for ${result.totalStudents} students`);
              await load(true);
            } catch (e: any) {
              Alert.alert('❌ Error', e.message);
            } finally {
              setSyncing(false);
            }
          },
        },
      ],
    );
  };

  const handleDelete = (jobId: string) => {
    Alert.alert('Delete Job', 'Are you sure you want to delete this job?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.deleteRlJob(jobId);
            await load(true);
          } catch (e: any) {
            Alert.alert('❌ Error', e.message);
          }
        },
      },
    ]);
  };

  // Status counts
  const counts = jobs.reduce((acc, j) => {
    acc[j.status] = (acc[j.status] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const formatDate = (d?: string) => {
    if (!d) return '—';
    try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch { return d; }
  };

  const renderJob = ({ item }: { item: AdminRlJob }) => {
    const statusColor = STATUS_COLORS[item.status] || colors.muted;
    return (
      <View style={[styles.jobCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.jobHeader}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.jobStatus, { color: statusColor }]}>{item.status}</Text>
          {item.isSimulation && (
            <View style={[styles.simBadge, { backgroundColor: '#f59e0b18' }]}>
              <Text style={[styles.simText, { color: '#f59e0b' }]}>SIM</Text>
            </View>
          )}
          <View style={{ flex: 1 }} />
          <TouchableOpacity onPress={() => handleDelete(item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Trash2 size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
        <Text style={[styles.jobStudent, { color: colors.text }]} numberOfLines={1}>Student: {item.studentId}</Text>
        <View style={styles.jobDates}>
          <Text style={[styles.jobDate, { color: colors.muted }]}>Created: {formatDate(item.createdAt)}</Text>
          {item.finishedAt && <Text style={[styles.jobDate, { color: colors.muted }]}>Done: {formatDate(item.finishedAt)}</Text>}
        </View>
        {item.error && <Text style={styles.jobError} numberOfLines={2}>⚠ {item.error}</Text>}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={[styles.headerIcon, { backgroundColor: '#a855f718' }]}>
          <Brain size={18} color="#a855f7" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>RL Recommendations</Text>
          <Text style={[styles.headerSub, { color: colors.muted }]}>{jobs.length} jobs</Text>
        </View>
        <TouchableOpacity onPress={() => setDrawerVisible(true)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Menu size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Status pills */}
      <View style={styles.pillRow}>
        {(['Ready', 'Running', 'Queued', 'Failed'] as RlJobStatus[]).map(status => (
          <View key={status} style={[styles.pill, { backgroundColor: STATUS_COLORS[status] + '18' }]}>
            <View style={[styles.pillDot, { backgroundColor: STATUS_COLORS[status] }]} />
            <Text style={[styles.pillText, { color: STATUS_COLORS[status] }]}>{status}: {counts[status] ?? 0}</Text>
          </View>
        ))}
      </View>

      {/* Controls */}
      <View style={[styles.controls, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.simRow}>
          <Zap size={14} color="#f59e0b" />
          <Text style={[styles.simLabel, { color: colors.text }]}>Simulation Mode</Text>
          <Switch value={simulation} onValueChange={setSimulation} trackColor={{ true: '#f59e0b' }} />
        </View>
        <TouchableOpacity
          style={[styles.syncBtn, { backgroundColor: syncing ? colors.border : colors.primary }]}
          onPress={handleSyncAll}
          disabled={syncing}
        >
          {syncing ? <ActivityIndicator size="small" color="#fff" /> : <Play size={16} color="#fff" />}
          <Text style={styles.syncText}>{syncing ? 'Syncing…' : 'Sync All Students'}</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={item => item.id}
          renderItem={renderJob}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={styles.center}><Text style={{ color: colors.muted }}>No RL jobs found</Text></View>
          }
        />
      )}
      <AdminDrawerModal visible={drawerVisible} onClose={() => setDrawerVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  headerIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 1 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 12, paddingBottom: 0 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  pillDot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontSize: 12, fontWeight: '600' },
  controls: { margin: 12, borderRadius: 12, borderWidth: 1, padding: 14, gap: 12 },
  simRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  simLabel: { flex: 1, fontSize: 14, fontWeight: '500' },
  syncBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 10 },
  syncText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  list: { padding: 12, paddingBottom: 32 },
  jobCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10 },
  jobHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  jobStatus: { fontSize: 13, fontWeight: '700' },
  simBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  simText: { fontSize: 10, fontWeight: '700' },
  jobStudent: { fontSize: 13, marginBottom: 4 },
  jobDates: { flexDirection: 'row', gap: 12 },
  jobDate: { fontSize: 11 },
  jobError: { fontSize: 11, color: '#ef4444', marginTop: 6 },
});
