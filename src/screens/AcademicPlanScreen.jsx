import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const Section = ({ title, subtitle, items, footer }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {subtitle && (
        <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>{subtitle}</Text>
      )}

      {items.map((item, index) => (
        <View
          key={index}
          style={[
            styles.subjectPill,
            {
              backgroundColor: item.status === 'done' ? '#D1FAE5' : '#FFFFFF',
            },
          ]}
        >
          <Text
            style={{
              color: item.status === 'done' ? '#065F46' : '#000000',
              fontWeight: '600',
            }}
          >
            {item.name}
          </Text>
        </View>
      ))}

      <View style={styles.footer}>
        <Text style={{ color: '#16A34A', fontWeight: '600' }}>
          Completed: {footer.completed} hours
        </Text>
        <Text style={{ color: '#64748B' }}>
          Remaining: {footer.remaining} hours
        </Text>
      </View>
    </View>
  );
};

export default function AcademicPlanScreen() {
  return (
        <View style={{ flex: 1, padding: 16, backgroundColor: 'transparent' }}>
      {/* Title at the top */}
      <View style={{ marginTop: 50, marginBottom: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: '000000', textAlign: 'center' }}>
          My Academic Plan
        </Text>
      </View>

    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <Section
        title="General Education"
        subtitle="ENGLISH (12 CREDITS)"
        items={[
          { name: 'Intensive English', status: 'done' },
          { name: 'English I', status: 'done' },
          { name: 'English II', status: 'done' },
          { name: 'Writing Skills', status: 'done' },
          { name: 'Communication & Presentation Skills', status: 'done' },
          { name: 'Intro to Logic', status: 'done' },
          { name: 'Intro to Ethics', status: 'done' },
          { name: 'Music Appreciation', status: 'pending' },
        ]}
        footer={{ completed: 33, remaining: 0 }}
      />

      <Section
        title="Math & Science"
        subtitle="MATHEMATICS"
        items={[
          { name: 'Calculus I', status: 'done' },
          { name: 'Calculus II', status: 'done' },
          { name: 'Discrete Mathematics', status: 'done' },
          { name: 'Probability & Statistics', status: 'done' },
          { name: 'Calculus III', status: 'done' },
          { name: 'Differential Equations', status: 'done' },
          { name: 'Linear Algebra', status: 'done' },
          { name: 'Physics I', status: 'pending' },
        ]}
        footer={{ completed: 28, remaining: 4 }}
      />

      <Section
        title="ITCS Core"
        subtitle="COMP SCIENCE CORE"
        items={[
          { name: 'Computer & Information Skills', status: 'done' },
          { name: 'Introduction to Programming', status: 'done' },
          { name: 'Introduction to Computer Systems', status: 'done' },
          { name: 'Data Structures and Algorithms', status: 'done' },
          { name: 'Advanced Programming', status: 'done' },
          { name: 'Design and Analysis of Algorithms', status: 'done' },
          { name: 'Logic Design', status: 'done' },
          { name: 'Software Engineering', status: 'done' },
        ]}
        footer={{ completed: 58, remaining: 0 }}
      />

      <Section
        title="ITCS Electives"
        subtitle="CSELECTIVES"
        items={[
          { name: 'Digital Image Processing', status: 'done' },
          { name: '3D Computer Graphics & Visualization', status: 'pending' },
          { name: 'Computer Vision Systems', status: 'pending' },
          { name: 'Interactive Multimedia Systems', status: 'pending' },
          { name: 'Mixed & Augmented Reality', status: 'pending' },
          { name: 'Serious Computer Games', status: 'pending' },
          { name: 'Natural Language Processing', status: 'done' },
          { name: 'Introduction to Big Data', status: 'pending' },
        ]}
        footer={{ completed: 12, remaining: 0 }}
      />
    </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },

  sectionCard: {
    width: 280,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },

  sectionSubtitle: {
    fontSize: 12,
    marginBottom: 12,
    color: '#64748B',
  },

  subjectPill: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 10,
  },

  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  pageTitle: {
  fontSize: 24,
  fontWeight: '700',
  marginBottom: 20,
},
});
