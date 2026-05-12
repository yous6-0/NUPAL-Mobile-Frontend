import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { ArrowLeft, TrendingUp, AlertTriangle, Lightbulb, CheckCircle, XCircle, Zap, BookOpen } from 'lucide-react-native';
import type { JobFitResult, JobFitActionItem } from '../../../services/api/types/resume.types';

interface JobFitReportProps {
  data: JobFitResult;
  onBack: () => void;
}

function ScoreCircle({ score }: { score: number }) {
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <View style={[s.scoreCircle, { borderColor: color }]}>
      <Text style={[s.scoreNumber, { color }]}>{score}</Text>
      <Text style={s.scoreLabel}>Match</Text>
    </View>
  );
}

function Bar({ label, score, note }: { label: string; score: number; note?: string }) {
  const c = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={s.bLabel}>{label}</Text>
        <Text style={[s.bScore, { color: c }]}>{score}%</Text>
      </View>
      <View style={s.barTrack}><View style={[s.barFill, { width: `${score}%`, backgroundColor: c }]} /></View>
      {note && <Text style={s.bNote}>{note}</Text>}
    </View>
  );
}

export function JobFitReport({ data, onBack }: JobFitReportProps) {
  const b = data.breakdown;
  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <TouchableOpacity style={s.back} onPress={onBack}>
        <ArrowLeft size={18} color="#3b82f6" /><Text style={s.backT}>Back</Text>
      </TouchableOpacity>

      {/* Header */}
      <View style={s.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            {data.matchStatus && (
              <View style={[s.badge, { backgroundColor: data.overallScore >= 75 ? '#dcfce7' : '#fef3c7' }]}>
                <Text style={[s.badgeT, { color: data.overallScore >= 75 ? '#16a34a' : '#d97706' }]}>{data.matchStatus}</Text>
              </View>
            )}
            {data.jobTitle && <Text style={s.jobTitle}>{data.jobTitle}</Text>}
            {data.companyName && <Text style={s.company}>{data.companyName}</Text>}
          </View>
          <ScoreCircle score={data.overallScore} />
        </View>
      </View>

      {data.detailedSummary ? <View style={s.card}><Text style={s.secTitle}>Summary</Text><Text style={s.body}>{data.detailedSummary}</Text></View> : null}

      {/* Breakdown */}
      <View style={s.card}>
        <Text style={s.secTitle}>Score Breakdown</Text>
        <View style={{ gap: 14 }}>
          <Bar label="Skills" score={b.skills} note={b.skillsNote} />
          <Bar label="Experience" score={b.experience} note={b.experienceNote} />
          <Bar label="Domain" score={b.domain} note={b.domainNote} />
          <Bar label="Credentials" score={b.credentials} note={b.credentialsNote} />
          <Bar label="Readiness" score={b.readiness} />
        </View>
      </View>

      {/* Matched Skills */}
      {b.matchedSkills?.length > 0 && (
        <View style={s.card}>
          <View style={s.secH}><CheckCircle size={16} color="#10b981" /><Text style={s.secTitle}>Matched Skills</Text></View>
          {b.matchedSkills.map((sk: { skill: string; evidence: string; level: string }, i: number) => (
            <View key={i} style={s.skRow}>
              <View style={[s.skDot, { backgroundColor: '#86efac' }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.skName}>{sk.skill}</Text>
                <Text style={s.skEv}>{sk.evidence}</Text>
                <Text style={s.skLv}>{sk.level}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Missing Skills */}
      {b.missingSkills?.length > 0 && (
        <View style={s.card}>
          <View style={s.secH}><XCircle size={16} color="#ef4444" /><Text style={s.secTitle}>Missing Skills</Text></View>
          {b.missingSkills.map((sk: { skill: string; importance: string; fixable: string }, i: number) => (
            <View key={i} style={s.skRow}>
              <View style={[s.skDot, { backgroundColor: '#fca5a5' }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.skName}>{sk.skill}</Text>
                <Text style={s.skEv}>Importance: {sk.importance}</Text>
                <Text style={[s.skLv, { color: sk.fixable === 'Yes' ? '#16a34a' : '#dc2626' }]}>
                  {sk.fixable === 'Yes' ? '✓ Learnable' : '✗ Hard to acquire'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Lists */}
      {data.highlights?.length > 0 && (
        <View style={s.card}>
          <View style={s.secH}><TrendingUp size={16} color="#3b82f6" /><Text style={s.secTitle}>Highlights</Text></View>
          {data.highlights.map((h: string, i: number) => <Text key={i} style={s.li}>✦ {h}</Text>)}
        </View>
      )}
      {data.opportunities?.length > 0 && (
        <View style={s.card}>
          <View style={s.secH}><AlertTriangle size={16} color="#f59e0b" /><Text style={s.secTitle}>Opportunities</Text></View>
          {data.opportunities.map((o: string, i: number) => <Text key={i} style={s.li}>⚡ {o}</Text>)}
        </View>
      )}
      {data.recommendations?.length > 0 && (
        <View style={s.card}>
          <View style={s.secH}><Lightbulb size={16} color="#8b5cf6" /><Text style={s.secTitle}>Recommendations</Text></View>
          {data.recommendations.map((r: string, i: number) => <Text key={i} style={s.li}>💡 {r}</Text>)}
        </View>
      )}

      {/* Action Plan */}
      {data.actionPlan?.length > 0 && (
        <View style={s.card}>
          <View style={s.secH}><Zap size={16} color="#f97316" /><Text style={s.secTitle}>Action Plan</Text></View>
          {data.actionPlan.map((a: JobFitActionItem, i: number) => (
            <View key={i} style={[s.actCard, i > 0 && { marginTop: 10 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={s.actTitle}>{a.title}</Text>
                <View style={[s.prBadge, { backgroundColor: a.priority === 'High' ? '#fee2e2' : '#fef3c7' }]}>
                  <Text style={[s.prText, { color: a.priority === 'High' ? '#dc2626' : '#d97706' }]}>{a.priority}</Text>
                </View>
              </View>
              <Text style={s.actDesc}>{a.description}</Text>
              <Text style={s.actImp}>Impact: {a.expectedImpact}</Text>
            </View>
          ))}
        </View>
      )}

      {data.suggestedLearning?.length > 0 && (
        <View style={s.card}>
          <View style={s.secH}><BookOpen size={16} color="#3b82f6" /><Text style={s.secTitle}>Suggested Learning</Text></View>
          {data.suggestedLearning.map((l: string, i: number) => <Text key={i} style={s.li}>📚 {l}</Text>)}
        </View>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16, paddingVertical: 4 },
  backT: { fontSize: 14, fontWeight: '600', color: '#3b82f6' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#f1f5f9' },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 8 },
  badgeT: { fontSize: 12, fontWeight: '700' },
  jobTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  company: { fontSize: 14, color: '#64748b', marginTop: 2 },
  scoreCircle: { width: 72, height: 72, borderRadius: 36, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  scoreNumber: { fontSize: 24, fontWeight: '800' },
  scoreLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '600', marginTop: -2 },
  secH: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  secTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  body: { fontSize: 14, color: '#475569', lineHeight: 20 },
  bLabel: { fontSize: 13, fontWeight: '600', color: '#475569' },
  bScore: { fontSize: 13, fontWeight: '700' },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: '#f1f5f9', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  bNote: { fontSize: 11, color: '#94a3b8', fontStyle: 'italic' },
  skRow: { flexDirection: 'row', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f8fafc' },
  skDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  skName: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  skEv: { fontSize: 12, color: '#64748b', marginTop: 2 },
  skLv: { fontSize: 11, color: '#3b82f6', fontWeight: '500', marginTop: 2 },
  li: { fontSize: 14, color: '#475569', lineHeight: 22, marginBottom: 4 },
  actCard: { backgroundColor: '#f8fafc', borderRadius: 12, padding: 12 },
  actTitle: { fontSize: 14, fontWeight: '700', color: '#1e293b', flex: 1 },
  prBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  prText: { fontSize: 10, fontWeight: '700' },
  actDesc: { fontSize: 13, color: '#475569', lineHeight: 18 },
  actImp: { fontSize: 11, color: '#3b82f6', fontWeight: '500', marginTop: 6 },
});
