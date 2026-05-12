import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';

export interface FilterState {
    employmentTypes: string[];
    workTypes: string[];
    companies: string[];
    categories: string[];
}

interface FilterSidebarProps {
    onFilterChange: (filters: FilterState) => void;
    topCompanies?: string[];
    initialFilters?: FilterState;
    selectedFilters?: FilterState;
}

export function FilterSidebar({
    onFilterChange,
    topCompanies = [],
    initialFilters,
    selectedFilters: controlledFilters
}: FilterSidebarProps) {
    const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({
        'Work Type': true,
        'Type of Employment': true,
        'Categories': false,
        'Top Companies': true,
    });

    const [internalFilters, setInternalFilters] = useState<FilterState>(initialFilters || {
        employmentTypes: [],
        workTypes: [],
        companies: [],
        categories: [],
    });

    const activeFilters = controlledFilters || internalFilters;

    useEffect(() => {
        if (!controlledFilters) {
            onFilterChange(internalFilters);
        }
    }, [internalFilters, onFilterChange, controlledFilters]);

    const toggleSection = (title: string) => {
        setOpenSections(prev => ({
            ...prev,
            [title]: !prev[title]
        }));
    };

    const handleCheckboxChange = (filterType: keyof FilterState, value: string) => {
        const updateFn = (prev: FilterState) => {
            const newFilters = { ...prev };
            const currentArray = newFilters[filterType] || [];

            if (currentArray.includes(value)) {
                newFilters[filterType] = currentArray.filter(v => v !== value);
            } else {
                newFilters[filterType] = [...currentArray, value];
            }
            return newFilters;
        };

        if (controlledFilters) {
            // Simplified for mobile: assume parent handles update if controlled, 
            // but we need to trigger the change. 
            // The web version passed a function updater, here we'll just pass the new state if possible
            // or rely on the parent's logic. Since we can't easily pass a function to a prop that expects a value in standard React flow unless designed for it.
            // But the prop is onFilterChange(filters).
            onFilterChange(updateFn(activeFilters));
        } else {
            setInternalFilters(prev => updateFn(prev));
        }
    };

    const renderSection = (title: string, options: string[], filterType: keyof FilterState) => {
        // Handle lowercase/uppercase matching if needed, web had some lowercasing logic for workTypes
        const isOpen = openSections[title];

        return (
            <View style={styles.section}>
                <TouchableOpacity
                    style={styles.header}
                    onPress={() => toggleSection(title)}
                    activeOpacity={0.7}
                >
                    <Text style={styles.headerText}>{title}</Text>
                    {isOpen ? <ChevronUp size={20} color="#0f172a" /> : <ChevronDown size={20} color="#0f172a" />}
                </TouchableOpacity>

                {isOpen && (
                    <View style={styles.optionsContainer}>
                        {options.map((option) => {
                            const valueToCheck = filterType === 'workTypes' ? option.toLowerCase() : option;
                            const isChecked = activeFilters[filterType].includes(valueToCheck);

                            return (
                                <TouchableOpacity
                                    key={option}
                                    style={styles.optionRow}
                                    onPress={() => handleCheckboxChange(filterType, valueToCheck)}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.checkbox, isChecked && styles.checkedCheckbox]}>
                                        {isChecked && <View style={styles.checkmark} />}
                                    </View>
                                    <Text style={styles.optionText}>{option}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {renderSection('Work Type', ['On-site', 'Remote', 'Hybrid'], 'workTypes')}
            {renderSection('Employment Type', ['Full-time', 'Part-time', 'Contract', 'Temporary', 'Internship'], 'employmentTypes')}
            {topCompanies.length > 0 && renderSection('Top Companies', topCompanies, 'companies')}
            {renderSection('Categories', ['Design', 'Marketing', 'Development', 'Sales', 'Customer Service', 'Engineering'], 'categories')}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        padding: 16,
    },
    section: {
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
        paddingVertical: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
    },
    optionsContainer: {
        marginTop: 12,
        gap: 12,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#cbd5e1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkedCheckbox: {
        borderColor: '#3b82f6',
        backgroundColor: '#3b82f6',
    },
    checkmark: {
        width: 10,
        height: 10,
        backgroundColor: 'white',
        borderRadius: 2,
    },
    optionText: {
        fontSize: 14,
        color: '#475569',
    },
});
