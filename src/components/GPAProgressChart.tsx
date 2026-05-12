import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { useTheme } from '../contexts/ThemeContext';

interface SemesterData {
    term: string;
    semesterGpa: number;
    cumulativeGpa: number;
}

interface GPAProgressChartProps {
    semesters: SemesterData[];
}

export function GPAProgressChart({ semesters }: GPAProgressChartProps) {
    const { colors } = useTheme();

    if (!semesters || semesters.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={[styles.emptyText, { color: colors.text }]}>
                    No GPA data available yet
                </Text>
            </View>
        );
    }

    // Calculate dynamic min/max
    const allGpas = semesters.flatMap(s => [s.semesterGpa, s.cumulativeGpa]);
    const minGpa = Math.floor(Math.min(...allGpas) * 10) / 10 - 0.2;
    const finalMin = Math.max(0, minGpa);
    const finalMax = 4.0;

    // Determine Y-axis offset (rounding down to nearest 0.25)
    const yAxisOffset = Math.floor(finalMin * 4) / 4;

    // Calculate visual range (e.g. 4.0 - 3.0 = 1.0)
    const range = finalMax - yAxisOffset;

    // Normalize data (subtract offset) so chart plots from 0 to Range
    // This avoids the library adding offset + maxValue (3+4=7) issue
    // Round to 2 decimals to avoid floating point artifacts (e.g. 0.720000001)
    const normalize = (value: number) => Number((value - yAxisOffset).toFixed(2));

    const semesterGpaData = semesters.map(s => ({
        value: normalize(s.semesterGpa),
        label: s.term.replace(/\s+/g, '\n'),
        dataPointText: s.semesterGpa.toFixed(2),
    }));

    const cumulativeGpaData = semesters.map(s => ({
        value: normalize(s.cumulativeGpa),
        dataPointText: s.cumulativeGpa.toFixed(2),
    }));

    // Configure Axis
    const step = 0.25;
    const noOfSections = range / step;

    return (
        <View style={styles.container}>
            {/* Legend */}
            <View style={styles.legend}>
                <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#3B82F6' }]} />
                    <Text style={[styles.legendText, { color: colors.text }]}>
                        Semester GPA
                    </Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
                    <Text style={[styles.legendText, { color: colors.text }]}>
                        Cumulative GPA
                    </Text>
                </View>
            </View>

            {/* Chart */}
            <LineChart
                data={semesterGpaData}
                data2={cumulativeGpaData}
                height={220}
                spacing={semesters.length > 4 ? 60 : 80}
                initialSpacing={20}
                adjustToWidth
                color1="#3B82F6"
                color2="#10B981"
                thickness={3}
                startFillColor1="rgba(59, 130, 246, 0.1)"
                startFillColor2="rgba(16, 185, 129, 0.1)"
                endFillColor1="rgba(59, 130, 246, 0)"
                endFillColor2="rgba(16, 185, 129, 0)"
                startOpacity={0.9}
                endOpacity={0.2}
                yAxisColor="#E2E8F0"
                xAxisColor="#E2E8F0"
                yAxisThickness={1}
                xAxisThickness={1}
                yAxisTextStyle={{ color: colors.text, fontSize: 10 }}
                xAxisLabelTextStyle={{ color: colors.text, fontSize: 9, textAlign: 'center' }}
                curved
                dataPointsColor1="#3B82F6"
                dataPointsColor2="#10B981"
                dataPointsRadius={4}
                textColor1="#1E293B"
                textColor2="#1E293B"
                textShiftY={-10}
                textShiftX={-10}
                textFontSize={10}

                // Manual Scale Config
                maxValue={range} // Typically 1.0 or 2.0
                noOfSections={noOfSections}
                // Add offset back to labels so they show real GPA (e.g. 0.5 + 3.0 = 3.5)
                formatYLabel={(label) => (parseFloat(label) + yAxisOffset).toFixed(2)}

                rotateLabel={false}
                hideRules
                hideDataPoints={false}
                showValuesAsDataPointsText={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 16,
    },
    legend: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 20,
        gap: 24,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    legendDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    legendText: {
        fontSize: 12,
        fontWeight: '600',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: {
        fontSize: 14,
        opacity: 0.6,
    },
});
