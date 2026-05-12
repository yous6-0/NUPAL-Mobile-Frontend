import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { Link2, FileText, Target, ChevronDown } from 'lucide-react-native';
import type { ResumeHistoryItem } from '../../../services/api/types/resume.types';

interface JobFitFormProps {
  resumeHistory: ResumeHistoryItem[];
  isAnalyzing: boolean;
  onAnalyze: (params: { jobUrl?: string; jobDescription?: string; resumeId?: string }) => void;
}

export function JobFitForm({ resumeHistory, isAnalyzing, onAnalyze }: JobFitFormProps) {
  const [mode, setMode] = useState<'url' | 'text'>('url');
  const [jobUrl, setJobUrl] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(
    resumeHistory.length > 0 ? resumeHistory[0].id : null,
  );
  const [showResumePicker, setShowResumePicker] = useState(false);

  const selectedResume = resumeHistory.find((r) => r.id === selectedResumeId);

  const canAnalyze =
    !isAnalyzing &&
    selectedResumeId &&
    (mode === 'url' ? jobUrl.trim().length > 0 : jobDescription.trim().length > 0);

  const handleSubmit = () => {
    if (!canAnalyze) return;
    onAnalyze({
      jobUrl: mode === 'url' ? jobUrl.trim() : undefined,
      jobDescription: mode === 'text' ? jobDescription.trim() : undefined,
      resumeId: selectedResumeId!,
    });
  };

  return (
    <View style={styles.container}>
      {/* Mode toggle */}
      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[styles.modeTab, mode === 'url' && styles.modeTabActive]}
          onPress={() => setMode('url')}
        >
          <Link2 size={14} color={mode === 'url' ? '#ffffff' : '#64748b'} />
          <Text style={[styles.modeTabText, mode === 'url' && styles.modeTabTextActive]}>Job URL</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeTab, mode === 'text' && styles.modeTabActive]}
          onPress={() => setMode('text')}
        >
          <FileText size={14} color={mode === 'text' ? '#ffffff' : '#64748b'} />
          <Text style={[styles.modeTabText, mode === 'text' && styles.modeTabTextActive]}>Paste Description</Text>
        </TouchableOpacity>
      </View>

      {/* Input */}
      {mode === 'url' ? (
        <View style={styles.inputBox}>
          <Text style={styles.label}>Job Posting URL</Text>
          <TextInput
            style={styles.input}
            placeholder="https://wuzzuf.net/jobs/..."
            placeholderTextColor="#94a3b8"
            value={jobUrl}
            onChangeText={setJobUrl}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>
      ) : (
        <View style={styles.inputBox}>
          <Text style={styles.label}>Job Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Paste the full job description here..."
            placeholderTextColor="#94a3b8"
            value={jobDescription}
            onChangeText={setJobDescription}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
        </View>
      )}

      {/* Resume Selector */}
      <View style={styles.inputBox}>
        <Text style={styles.label}>Compare With Resume</Text>
        {resumeHistory.length === 0 ? (
          <View style={styles.emptyResume}>
            <Text style={styles.emptyResumeText}>Upload a resume first in the Resume Analyzer tab</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.resumeSelector}
            onPress={() => setShowResumePicker(!showResumePicker)}
          >
            <FileText size={16} color="#3b82f6" />
            <Text style={styles.resumeSelectorText} numberOfLines={1}>
              {selectedResume?.fileName || 'Select a resume'}
            </Text>
            <ChevronDown size={16} color="#94a3b8" />
          </TouchableOpacity>
        )}

        {showResumePicker && resumeHistory.length > 0 && (
          <View style={styles.pickerDropdown}>
            <ScrollView style={{ maxHeight: 150 }}>
              {resumeHistory.map((r) => (
                <TouchableOpacity
                  key={r.id}
                  style={[styles.pickerItem, r.id === selectedResumeId && styles.pickerItemActive]}
                  onPress={() => {
                    setSelectedResumeId(r.id);
                    setShowResumePicker(false);
                  }}
                >
                  <Text style={[styles.pickerItemText, r.id === selectedResumeId && styles.pickerItemTextActive]}>
                    {r.fileName}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Analyze Button */}
      <TouchableOpacity
        style={[styles.analyzeBtn, !canAnalyze && styles.analyzeBtnDisabled]}
        onPress={handleSubmit}
        disabled={!canAnalyze}
        activeOpacity={0.8}
      >
        {isAnalyzing ? (
          <>
            <ActivityIndicator size="small" color="#ffffff" />
            <Text style={styles.analyzeBtnText}>Analyzing...</Text>
          </>
        ) : (
          <>
            <Target size={18} color="#ffffff" />
            <Text style={styles.analyzeBtnText}>Analyze Job Fit</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  modeTabActive: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
  modeTabText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  modeTabTextActive: { color: '#ffffff' },
  inputBox: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#475569' },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    fontSize: 14,
    color: '#1e293b',
  },
  textArea: { minHeight: 120 },
  emptyResume: {
    backgroundColor: '#fefce8',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  emptyResumeText: { fontSize: 13, color: '#92400e', textAlign: 'center' },
  resumeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
  },
  resumeSelectorText: { flex: 1, fontSize: 14, color: '#1e293b' },
  pickerDropdown: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 4,
    overflow: 'hidden',
  },
  pickerItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  pickerItemActive: { backgroundColor: '#eff6ff' },
  pickerItemText: { fontSize: 13, color: '#475569' },
  pickerItemTextActive: { color: '#3b82f6', fontWeight: '600' },
  analyzeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 4,
  },
  analyzeBtnDisabled: { backgroundColor: '#cbd5e1' },
  analyzeBtnText: { fontSize: 15, fontWeight: '700', color: '#ffffff' },
});
