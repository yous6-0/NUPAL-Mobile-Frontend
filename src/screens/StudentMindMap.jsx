import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');
const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

const Arrow = ({ expanded }) => (
  <Text
    style={{
      marginLeft: 8,
      fontSize: 28,
      transform: [{ rotate: expanded ? '180deg' : '0deg' }],
    }}
  >
    ▾
  </Text>
);

function AnimatedBackground() {
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(animation, {
        toValue: 1,
        duration: 15000,
        useNativeDriver: false,
      })
    ).start();
  }, []);

  const color1 = animation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['#C7D7F2', '#E8F0FE', '#C7D7F2'], // soft sky blue
  });

  const color2 = animation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['#D0BCFF', '#F3E8FF', '#D0BCFF'], // light lavender
  });

  const color3 = animation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['#C7EDE3', '#E6F4EA', '#C7EDE3'], // mint / green tint
  });

  return (
    <AnimatedGradient
      colors={[color1, color2, color3]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
  );
}

export default function StudentMindMap() {
  const [studentExpanded, setStudentExpanded] = useState(false);
  const [expandedSemester, setExpandedSemester] = useState(null);

  const semesters = Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    title: `Semester ${i + 1}`,
    courses: Array.from({ length: 6 }, (_, j) => `Course ${j + 1}`),
  }));

  // Create an animated value for each semester
  const animatedHeights = useRef(
    semesters.reduce((acc, semester) => {
      acc[semester.id] = new Animated.Value(0); // Initially, height is 0
      return acc;
    }, {})
  ).current;

  const toggleSemester = (semesterId) => {
    const isExpanded = expandedSemester === semesterId;

    setExpandedSemester(isExpanded ? null : semesterId);

    Animated.timing(animatedHeights[semesterId], {
      toValue: isExpanded ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  return (
    <View style={styles.screen}>
      <AnimatedBackground />

      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.pageTitle}>Academic Mind-map</Text>
        {/* STUDENT NODE */}
        <TouchableOpacity
          style={styles.studentNode}
          onPress={() => {
            setStudentExpanded(!studentExpanded);
            setExpandedSemester(null);
          }}
          activeOpacity={0.8}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.studentText}>Student</Text>
            <Arrow expanded={studentExpanded} />
          </View>
        </TouchableOpacity>

        {/* SEMESTERS */}
        {studentExpanded && (
          <View style={styles.semesterGrid}>
            {semesters.map((semester) => {
              const expandHeight = animatedHeights[semester.id].interpolate({
                inputRange: [0, 1],
                outputRange: [0, 100], // Change the height value here for the drop-down size
              });

              return (
                <View key={semester.id} style={styles.semesterColumn}>
                  <TouchableOpacity
                    style={[
                      styles.semesterNode,
                      (semester.id === 6 || semester.id === 7 || semester.id === 8) &&
                        styles.glassSemester, // Apply glass effect for Semesters 6, 7, 8
                    ]}
                    onPress={() => toggleSemester(semester.id)}
                    activeOpacity={0.8}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={styles.semesterText}>{semester.title}</Text>
                      <Arrow expanded={expandedSemester === semester.id} />
                    </View>
                  </TouchableOpacity>

                  {/* COURSES with drop-down animation */}
                  {expandedSemester === semester.id && (
                    <Animated.View
                      style={[styles.courseList, { height: expandHeight, overflow: 'hidden' }]}
                    >
                      {semester.courses.map((course) => (
                        <View key={course} style={styles.courseNode}>
                          <Text style={styles.courseText}>{course}</Text>
                        </View>
                      ))}
                    </Animated.View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 50,
    padding: 24,
    alignItems: 'center',
  },

  studentNode: {
    width: 160,
    paddingVertical: 16,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    marginBottom: 32,
    elevation: 4,
  },

  studentText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '400',
  },

  semesterGrid: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },

  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  semesterColumn: {
    width: '80%',
    alignItems: 'center',
  },

  semesterNode: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    elevation: 2,
  },

  glassSemester: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // Transparent white background
    backdropFilter: 'blur(30px)', // This may work in web environments, but for React Native, use blurRadius
    borderColor: 'rgba(255, 255, 255, 0.3)', // Semi-transparent border color
    borderWidth: 3,
    shadowColor: 'rgba(0, 0, 0, 0.2)', // Adds a subtle shadow to enhance the glass effect
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    shadowOpacity: 1,
    overflow: 'hidden', // Ensures the rounded corners are visible
  },

  semesterText: {
    color: '#1e293b',
    fontSize: 13,
    fontWeight: '350',
  },

  courseList: {
    marginTop: 12,
    gap: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between', // Ensures 3 courses per row
  },

  courseNode: {
    width: '30%', // 3 courses per row
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    marginBottom: 12, // Adds space between rows
  },

  courseText: { 
    color: '#334155',
    fontSize: 11,
    fontWeight: '500',
  },
  pageTitle: {
  fontSize: 24,
  fontWeight: '700',
  paddingTop: 50,
  marginBottom: 40,
  color: 'rgba(0, 0, 0, 0.4)', // slightly transparent black
  textAlign: 'center',
},

});
