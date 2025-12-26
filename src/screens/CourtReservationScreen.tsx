import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, User } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

type CourtType = 'padel' | 'football';

interface TimeSlot {
    time: string;
    available: boolean;
}

const COURT_DATA = {
    padel: {
        name: 'Padel',
        courts: ['Padel Court 1', 'Padel Court 2'],
        color: '#3b82f6',
    },
    football: {
        name: 'Football',
        courts: ['Football Court'],
        color: '#10b981',
    },
};

// Generate time slots from 8:30 AM to 8:30 PM (hourly)
const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const startHour = 8;
    const startMinute = 30;
    const endHour = 20;
    const endMinute = 30;

    for (let hour = startHour; hour <= endHour; hour++) {
        if (hour === endHour && startMinute > endMinute) break;

        const time12hr = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        const period = hour >= 12 ? 'PM' : 'AM';
        const timeStr = `${time12hr}:${startMinute.toString().padStart(2, '0')} ${period}`;

        // Randomly set availability for demo purposes
        slots.push({
            time: timeStr,
            available: Math.random() > 0.3,
        });
    }

    return slots;
};

const DAYS = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'];
const DATES = [26, 27, 28, 29, 30, 31, 1];

export function CourtReservationScreen() {
    const navigation = useNavigation();
    const [selectedDay, setSelectedDay] = useState(0);
    const [selectedCourtType, setSelectedCourtType] = useState<CourtType>('padel');
    const [timeSlots] = useState(generateTimeSlots());

    const currentCourt = COURT_DATA[selectedCourtType];

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.logo}>
                    <Text style={styles.logoNU}>NU</Text>
                    <Text style={styles.logoPal}>Pal</Text>
                </Text>
                <TouchableOpacity onPress={() => (navigation as any).navigate('Profile')}>
                    <User size={24} color="#3b82f6" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Title */}
                <View style={styles.titleSection}>
                    <Text style={styles.title}>Court Reservation</Text>
                    <Text style={styles.subtitle}>Friday, December 26</Text>
                </View>

                {/* Date Selector */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.dateScroll}
                    contentContainerStyle={styles.dateScrollContent}
                >
                    {DAYS.map((day, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.dateButton,
                                selectedDay === index && styles.dateButtonActive,
                            ]}
                            onPress={() => setSelectedDay(index)}
                        >
                            <Text style={[
                                styles.dayText,
                                selectedDay === index && styles.dayTextActive,
                            ]}>
                                {day}
                            </Text>
                            <Text style={[
                                styles.dateText,
                                selectedDay === index && styles.dateTextActive,
                            ]}>
                                {DATES[index]}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Court Type Selector */}
                <View style={styles.courtTypeSection}>
                    <TouchableOpacity
                        style={[
                            styles.courtTypeButton,
                            selectedCourtType === 'padel' && styles.courtTypeButtonActive,
                        ]}
                        onPress={() => setSelectedCourtType('padel')}
                    >
                        <Text style={[
                            styles.courtTypeText,
                            selectedCourtType === 'padel' && styles.courtTypeTextActive,
                        ]}>
                            🎾 Padel
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.courtTypeButton,
                            selectedCourtType === 'football' && styles.courtTypeButtonActive,
                        ]}
                        onPress={() => setSelectedCourtType('football')}
                    >
                        <Text style={[
                            styles.courtTypeText,
                            selectedCourtType === 'football' && styles.courtTypeTextActive,
                        ]}>
                            ⚽ Football
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Court Name and Location */}
                <View style={styles.courtInfoSection}>
                    <Text style={styles.courtName}>Sports Zone</Text>
                </View>

                {/* Time Slots Grid */}
                <View style={styles.slotsSection}>
                    {currentCourt.courts.map((courtName, courtIndex) => (
                        <View key={courtIndex} style={styles.courtColumn}>
                            <Text style={styles.courtColumnTitle}>{courtName}</Text>
                            {timeSlots.map((slot, slotIndex) => (
                                <TouchableOpacity
                                    key={slotIndex}
                                    style={[
                                        styles.timeSlot,
                                        !slot.available && styles.timeSlotUnavailable,
                                    ]}
                                    disabled={!slot.available}
                                    onPress={() => {
                                        // Handle slot selection
                                        console.log(`Selected: ${courtName} at ${slot.time}`);
                                    }}
                                >
                                    <Text style={[
                                        styles.timeSlotText,
                                        !slot.available && styles.timeSlotTextUnavailable,
                                    ]}>
                                        {slot.time}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    ))}
                </View>

                {/* Legend */}
                <View style={styles.legend}>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendBox, styles.legendAvailable]} />
                        <Text style={styles.legendText}>Available</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendBox, styles.legendUnavailable]} />
                        <Text style={styles.legendText}>Booked</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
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
    titleSection: {
        padding: 16,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: '#64748b',
    },
    dateScroll: {
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    dateScrollContent: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    dateButton: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#f8fafc',
        minWidth: 60,
    },
    dateButtonActive: {
        backgroundColor: '#3b82f6',
    },
    dayText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#64748b',
        marginBottom: 4,
    },
    dayTextActive: {
        color: '#ffffff',
    },
    dateText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    dateTextActive: {
        color: '#ffffff',
    },
    courtTypeSection: {
        flexDirection: 'row',
        padding: 16,
        gap: 12,
        backgroundColor: '#ffffff',
    },
    courtTypeButton: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#f8fafc',
        borderWidth: 2,
        borderColor: '#e2e8f0',
        alignItems: 'center',
    },
    courtTypeButtonActive: {
        backgroundColor: '#eff6ff',
        borderColor: '#3b82f6',
    },
    courtTypeText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748b',
    },
    courtTypeTextActive: {
        color: '#3b82f6',
    },
    courtInfoSection: {
        padding: 16,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    courtName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1e293b',
    },
    slotsSection: {
        flexDirection: 'row',
        padding: 16,
        gap: 12,
    },
    courtColumn: {
        flex: 1,
    },
    courtColumnTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 12,
        textAlign: 'center',
    },
    timeSlot: {
        backgroundColor: '#ffffff',
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginBottom: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    timeSlotUnavailable: {
        backgroundColor: '#f1f5f9',
        opacity: 0.6,
    },
    timeSlotText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1e293b',
    },
    timeSlotTextUnavailable: {
        color: '#cbd5e1',
    },
    legend: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 24,
        padding: 16,
        marginBottom: 80,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    legendBox: {
        width: 20,
        height: 20,
        borderRadius: 4,
    },
    legendAvailable: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    legendUnavailable: {
        backgroundColor: '#f1f5f9',
    },
    legendText: {
        fontSize: 13,
        color: '#64748b',
    },
});
