import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withTiming } from 'react-native-reanimated';
import { Skill } from '../../services/api/types/dynamicSkills.types';

interface SkillCardProps {
    skill: Skill;
    index: number;
}

const RADIUS = 36;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function SkillCard({ skill, index }: SkillCardProps) {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(20);

    useEffect(() => {
        opacity.value = withDelay(index * 100, withTiming(1, { duration: 500 }));
        translateY.value = withDelay(index * 100, withTiming(0, { duration: 500 }));
    }, [index]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            opacity: opacity.value,
            transform: [{ translateY: translateY.value }],
        };
    });

    const strokeDashoffset = CIRCUMFERENCE - (skill.level / 100) * CIRCUMFERENCE;

    return (
        <Animated.View style={[styles.cardContainer, animatedStyle]}>
            <View style={styles.card}>
                {/* Content */}
                <View style={styles.cardContent}>
                    {/* Circular Progress */}
                    <View style={styles.chartContainer}>
                        <Svg height="96" width="96" viewBox="0 0 96 96">
                            <Defs>
                                <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                                    <Stop offset="0" stopColor="#60a5fa" stopOpacity="1" />
                                    <Stop offset="1" stopColor="#3b82f6" stopOpacity="1" />
                                </LinearGradient>
                            </Defs>
                            {/* Background Circle */}
                            <Circle
                                cx="48"
                                cy="48"
                                r={RADIUS}
                                stroke="#e2e8f0"
                                strokeWidth="8"
                                fill="none"
                            />
                            {/* Progress Circle */}
                            <Circle
                                cx="48"
                                cy="48"
                                r={RADIUS}
                                stroke="url(#grad)"
                                strokeWidth="8"
                                fill="none"
                                strokeDasharray={CIRCUMFERENCE}
                                strokeDashoffset={strokeDashoffset}
                                strokeLinecap="round"
                                rotation="-90"
                                origin="48, 48"
                            />
                        </Svg>
                        {/* Percentage Text */}
                        <View style={styles.percentageContainer}>
                            <Text style={styles.percentageText}>{skill.level}%</Text>
                        </View>
                    </View>

                    {/* Skill Name */}
                    <Text style={styles.skillName}>{skill.name}</Text>

                    {/* Category Badge */}
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{skill.category}</Text>
                    </View>
                </View>
            </View>
        </Animated.View>
    );
}

interface SkillsDisplayProps {
    skills: Skill[];
}

export function SkillsDisplay({ skills }: SkillsDisplayProps) {
    if (!skills || skills.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            <View style={styles.grid}>
                {skills.slice(0, 4).map((skill, index) => (
                    <SkillCard key={skill.name} skill={skill} index={index} />
                ))}
            </View>
        </View>
    );
}

const windowWidth = Dimensions.get('window').width;
const cardWidth = (windowWidth - 48 - 16) / 2; // (Screen width - padding - gap) / 2

const styles = StyleSheet.create({
    container: {
        marginTop: 32,
        paddingHorizontal: 24,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    cardContainer: {
        width: cardWidth,
        marginBottom: 16,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        alignItems: 'center',
    },
    cardContent: {
        alignItems: 'center',
        gap: 12,
    },
    chartContainer: {
        width: 96,
        height: 96,
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    percentageContainer: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
    percentageText: {
        fontSize: 20, // 2xl usually 24, but 20 fits better here maybe
        fontWeight: 'bold',
        color: '#0f172a', // slate-900
    },
    skillName: {
        textAlign: 'center',
        fontSize: 14,
        fontWeight: '600',
        color: '#0f172a',
    },
    badge: {
        backgroundColor: '#eff6ff', // blue-50
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 9999,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#2563eb', // blue-600
    }
});
