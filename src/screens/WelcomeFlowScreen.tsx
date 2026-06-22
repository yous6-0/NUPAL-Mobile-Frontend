import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Dimensions,
    ViewToken,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { MessageSquare, Briefcase, BookOpen, ArrowRight } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../auth/AuthContext';

const { width } = Dimensions.get('window');

interface Slide {
    id: string;
    title: string;
    subtitle: string;
    icon?: any;
    showCTA?: boolean;
}

const slides: Slide[] = [
    {
        id: '1',
        title: 'Welcome to NUPal',
        subtitle: 'Your AI-powered companion for university life at Nile University',
    },
    {
        id: '2',
        title: 'Everything You Need',
        subtitle: 'AI Chatbot • Career Hub • Academic Planner',
    },
    {
        id: '3',
        title: 'Get Started',
        subtitle: 'Join thousands of students simplifying their academic journey',
        showCTA: true,
    },
];

export function WelcomeFlowScreen() {
    const navigation = useNavigation();
    const { user, completeWelcome } = useAuth();
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);

    const handleSkip = async () => {
        await completeWelcome();
        (navigation as any).navigate('Landing');
    };

    const handleGetStarted = async () => {
        await completeWelcome();
        (navigation as any).navigate('Landing');
    };

    const handleNext = () => {
        if (currentIndex < slides.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
        }
    };

    const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
        if (viewableItems.length > 0 && viewableItems[0].index !== null) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 50,
    }).current;

    const renderSlide = ({ item, index }: { item: Slide; index: number }) => {
        return (
            <View style={styles.slide}>
                <View style={styles.slideContent}>
                    {/* Icon/Visual */}
                    {index === 0 && (
                        <View style={styles.logoContainer}>
                            <Text style={styles.logoText}>
                                <Text style={styles.logoNU}>NU</Text>
                                <Text style={styles.logoPal}>Pal</Text>
                            </Text>
                        </View>
                    )}

                    {index === 1 && (
                        <View style={styles.featuresContainer}>
                            <View style={styles.featureItem}>
                                <View style={[styles.featureIconBox, { backgroundColor: '#dbeafe' }]}>
                                    <MessageSquare size={32} color="#3b82f6" />
                                </View>
                                <Text style={styles.featureLabel}>AI Chatbot</Text>
                                <Text style={styles.featureDesc}>Get instant answers</Text>
                            </View>

                            <View style={styles.featureItem}>
                                <View style={[styles.featureIconBox, { backgroundColor: '#d1fae5' }]}>
                                    <Briefcase size={32} color="#10b981" />
                                </View>
                                <Text style={styles.featureLabel}>Career Hub</Text>
                                <Text style={styles.featureDesc}>Explore opportunities</Text>
                            </View>

                            <View style={styles.featureItem}>
                                <View style={[styles.featureIconBox, { backgroundColor: '#fef3c7' }]}>
                                    <BookOpen size={32} color="#f59e0b" />
                                </View>
                                <Text style={styles.featureLabel}>Academic Planner</Text>
                                <Text style={styles.featureDesc}>Track your progress</Text>
                            </View>
                        </View>
                    )}

                    {index === 2 && (
                        <View style={styles.finalContainer}>
                            <Text style={styles.finalEmoji}>🎓</Text>
                        </View>
                    )}

                    {/* Text Content */}
                    <View style={styles.textContainer}>
                        <Text style={styles.slideTitle}>{item.title}</Text>
                        <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
                    </View>

                    {/* CTA Button on last slide */}
                    {item.showCTA && (
                        <TouchableOpacity style={styles.ctaButton} onPress={handleGetStarted} activeOpacity={0.8}>
                            <Text style={styles.ctaButtonText}>Next</Text>
                            <ArrowRight size={20} color="#ffffff" />
                        </TouchableOpacity>
                    )}

                    {/* Next button for first two slides */}
                    {!item.showCTA && (
                        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                            <Text style={styles.nextButtonText}>Next</Text>
                            <ArrowRight size={18} color="#3b82f6" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Skip Button */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                    <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>
            </View>

            {/* Slides */}
            <FlatList
                ref={flatListRef}
                data={slides}
                renderItem={renderSlide}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                scrollEventThrottle={16}
            />

            {/* Dot Indicators */}
            <View style={styles.pagination}>
                {slides.map((_, index) => (
                    <View
                        key={index}
                        style={[
                            styles.dot,
                            index === currentIndex ? styles.dotActive : styles.dotInactive,
                        ]}
                    />
                ))}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: 20,
        paddingTop: 8,
    },
    skipButton: {
        padding: 8,
    },
    skipText: {
        fontSize: 16,
        color: '#64748b',
        fontWeight: '500',
    },
    slide: {
        width: width,
        flex: 1,
    },
    slideContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
        paddingBottom: 80,
    },
    logoContainer: {
        marginBottom: 40,
    },
    logoText: {
        fontSize: 64,
        fontWeight: '800',
        letterSpacing: -2,
    },
    logoNU: {
        color: '#3b82f6',
    },
    logoPal: {
        color: '#1e293b',
    },
    featuresContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 16,
        marginBottom: 32,
    },
    featureItem: {
        alignItems: 'center',
        width: '30%',
    },
    featureIconBox: {
        width: 72,
        height: 72,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    featureLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 4,
        textAlign: 'center',
    },
    featureDesc: {
        fontSize: 12,
        color: '#64748b',
        textAlign: 'center',
    },
    finalContainer: {
        marginBottom: 40,
    },
    finalEmoji: {
        fontSize: 80,
    },
    textContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    slideTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1e293b',
        textAlign: 'center',
        marginBottom: 16,
        lineHeight: 40,
    },
    slideSubtitle: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 16,
    },
    ctaButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#3b82f6',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 12,
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    ctaButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 12,
        paddingHorizontal: 24,
    },
    nextButtonText: {
        color: '#3b82f6',
        fontSize: 16,
        fontWeight: '600',
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 32,
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    dotActive: {
        backgroundColor: '#3b82f6',
        width: 24,
    },
    dotInactive: {
        backgroundColor: '#cbd5e1',
    },
});
