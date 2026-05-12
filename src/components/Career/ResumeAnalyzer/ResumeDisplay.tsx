import React from 'react';
import { View, Text, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { User, Mail, Phone, MapPin, Linkedin, Github, Globe, Briefcase, GraduationCap, FolderOpen, Award, Languages, Star, ArrowLeft } from 'lucide-react-native';
import type { ParsedResume, ParsedResumeExperience, ParsedResumeEducation, ParsedResumeProject } from '../../../services/api/types/resume.types';

interface ResumeDisplayProps {
  data: ParsedResume;
  fileName: string;
  onBack: () => void;
}

export function ResumeDisplay({ data, fileName, onBack }: ResumeDisplayProps) {
  const openLink = (url: string | null) => {
    if (url) Linking.openURL(url.startsWith('http') ? url : `https://${url}`);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Back button */}
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <ArrowLeft size={18} color="#3b82f6" />
        <Text style={styles.backText}>Back to Upload</Text>
      </TouchableOpacity>

      {/* Header Card */}
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.avatarBox}>
            <User size={28} color="#3b82f6" />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{data.fullName || 'Unknown'}</Text>
            <Text style={styles.fileLabel}>{fileName}</Text>
          </View>
        </View>

        {/* Contact Info */}
        <View style={styles.contactGrid}>
          {data.email && (
            <View style={styles.contactRow}>
              <Mail size={14} color="#64748b" />
              <Text style={styles.contactText}>{data.email}</Text>
            </View>
          )}
          {data.phone && (
            <View style={styles.contactRow}>
              <Phone size={14} color="#64748b" />
              <Text style={styles.contactText}>{data.phone}</Text>
            </View>
          )}
          {data.location && (
            <View style={styles.contactRow}>
              <MapPin size={14} color="#64748b" />
              <Text style={styles.contactText}>{data.location}</Text>
            </View>
          )}
        </View>

        {/* Links */}
        <View style={styles.linksRow}>
          {data.linkedIn && (
            <TouchableOpacity style={styles.linkChip} onPress={() => openLink(data.linkedIn)}>
              <Linkedin size={12} color="#3b82f6" />
              <Text style={styles.linkText}>LinkedIn</Text>
            </TouchableOpacity>
          )}
          {data.gitHub && (
            <TouchableOpacity style={styles.linkChip} onPress={() => openLink(data.gitHub)}>
              <Github size={12} color="#3b82f6" />
              <Text style={styles.linkText}>GitHub</Text>
            </TouchableOpacity>
          )}
          {data.website && (
            <TouchableOpacity style={styles.linkChip} onPress={() => openLink(data.website)}>
              <Globe size={12} color="#3b82f6" />
              <Text style={styles.linkText}>Website</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Summary */}
      {data.summary && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text style={styles.bodyText}>{data.summary}</Text>
        </View>
      )}

      {/* Technical Skills */}
      {data.technicalSkills?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Technical Skills</Text>
          <View style={styles.chipGrid}>
            {data.technicalSkills.map((skill: string, i: number) => (
              <View key={i} style={styles.skillChip}>
                <Text style={styles.skillChipText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Soft Skills */}
      {data.softSkills?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Soft Skills</Text>
          <View style={styles.chipGrid}>
            {data.softSkills.map((skill: string, i: number) => (
              <View key={i} style={[styles.skillChip, styles.softSkillChip]}>
                <Text style={[styles.skillChipText, styles.softSkillText]}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Experience */}
      {data.experience?.length > 0 && (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Briefcase size={16} color="#3b82f6" />
            <Text style={styles.sectionTitle}>Experience</Text>
          </View>
          {data.experience.map((exp: ParsedResumeExperience, i: number) => (
            <View key={i} style={[styles.entryBlock, i > 0 && styles.entryBorder]}>
              <Text style={styles.entryTitle}>{exp.title || 'Untitled Role'}</Text>
              <Text style={styles.entrySubtitle}>{[exp.company, exp.location].filter(Boolean).join(' · ')}</Text>
              <Text style={styles.entryDate}>
                {[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
              </Text>
              {exp.bullets?.map((b: string, j: number) => (
                <Text key={j} style={styles.bullet}>• {b}</Text>
              ))}
            </View>
          ))}
        </View>
      )}

      {/* Education */}
      {data.education?.length > 0 && (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <GraduationCap size={16} color="#3b82f6" />
            <Text style={styles.sectionTitle}>Education</Text>
          </View>
          {data.education.map((edu: ParsedResumeEducation, i: number) => (
            <View key={i} style={[styles.entryBlock, i > 0 && styles.entryBorder]}>
              <Text style={styles.entryTitle}>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</Text>
              <Text style={styles.entrySubtitle}>{[edu.institution, edu.location].filter(Boolean).join(' · ')}</Text>
              <Text style={styles.entryDate}>
                {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                {edu.gpa ? ` · GPA: ${edu.gpa}` : ''}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Projects */}
      {data.projects?.length > 0 && (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <FolderOpen size={16} color="#3b82f6" />
            <Text style={styles.sectionTitle}>Projects</Text>
          </View>
          {data.projects.map((proj: ParsedResumeProject, i: number) => (
            <View key={i} style={[styles.entryBlock, i > 0 && styles.entryBorder]}>
              <Text style={styles.entryTitle}>{proj.name || 'Untitled Project'}</Text>
              {proj.description && <Text style={styles.bodyText}>{proj.description}</Text>}
              {proj.technologies?.length > 0 && (
                <View style={[styles.chipGrid, { marginTop: 6 }]}>
                  {proj.technologies.map((t: string, j: number) => (
                    <View key={j} style={styles.techChip}>
                      <Text style={styles.techChipText}>{t}</Text>
                    </View>
                  ))}
                </View>
              )}
              {proj.bullets?.map((b: string, j: number) => (
                <Text key={j} style={styles.bullet}>• {b}</Text>
              ))}
            </View>
          ))}
        </View>
      )}

      {/* Certifications */}
      {data.certifications?.length > 0 && (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Award size={16} color="#3b82f6" />
            <Text style={styles.sectionTitle}>Certifications</Text>
          </View>
          {data.certifications.map((cert: string, i: number) => (
            <Text key={i} style={styles.listItem}>• {cert}</Text>
          ))}
        </View>
      )}

      {/* Languages */}
      {data.languages?.length > 0 && (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Languages size={16} color="#3b82f6" />
            <Text style={styles.sectionTitle}>Languages</Text>
          </View>
          <View style={styles.chipGrid}>
            {data.languages.map((lang: string, i: number) => (
              <View key={i} style={styles.skillChip}>
                <Text style={styles.skillChipText}>{lang}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Awards */}
      {data.awards?.length > 0 && (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Star size={16} color="#f59e0b" />
            <Text style={styles.sectionTitle}>Awards</Text>
          </View>
          {data.awards.map((award: string, i: number) => (
            <Text key={i} style={styles.listItem}>🏆 {award}</Text>
          ))}
        </View>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
    paddingVertical: 4,
  },
  backText: { fontSize: 14, fontWeight: '600', color: '#3b82f6' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  avatarBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: { flex: 1 },
  name: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  fileLabel: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  contactGrid: { gap: 6 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contactText: { fontSize: 13, color: '#475569' },
  linksRow: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  linkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  linkText: { fontSize: 12, color: '#3b82f6', fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  bodyText: { fontSize: 14, color: '#475569', lineHeight: 20 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  skillChip: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  skillChipText: { fontSize: 12, fontWeight: '500', color: '#3b82f6' },
  softSkillChip: { backgroundColor: '#f0fdf4' },
  softSkillText: { color: '#16a34a' },
  entryBlock: { paddingVertical: 10 },
  entryBorder: { borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  entryTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  entrySubtitle: { fontSize: 13, color: '#64748b', marginTop: 2 },
  entryDate: { fontSize: 12, color: '#94a3b8', marginTop: 2, marginBottom: 6 },
  bullet: { fontSize: 13, color: '#475569', lineHeight: 20, marginLeft: 4, marginTop: 2 },
  techChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  techChipText: { fontSize: 11, color: '#64748b', fontWeight: '500' },
  listItem: { fontSize: 14, color: '#475569', lineHeight: 22, marginBottom: 2 },
});
