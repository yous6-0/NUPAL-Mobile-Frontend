import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, MapPin, Code, Brain, BarChart, Cloud, Briefcase, DollarSign, TrendingUp, SlidersHorizontal } from 'lucide-react-native';
import { careerPaths } from '../data/careerData';

export function CareerHubScreen() {
  const [selectedCareerId, setSelectedCareerId] = useState(careerPaths[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('Cairo');
  const [showFilters, setShowFilters] = useState(false);

  // Filter states
  const [jobTypes, setJobTypes] = useState({
    partTime: false,
    fullTime: false,
    internship: false,
  });

  const [workTypes, setWorkTypes] = useState({
    onSite: false,
    online: false,
    hybrid: false,
  });

  const selectedCareer = careerPaths.find(c => c.id === selectedCareerId) || careerPaths[0];

  const careerIcons: Record<string, any> = {
    'Code': Code,
    'Brain': Brain,
    'BarChart': BarChart,
    'Cloud': Cloud,
  };

  const IconComponent = careerIcons[selectedCareer.icon] || Code;

  const handleSearch = () => {
    // In a real app, this would fetch jobs from an API with filters
    console.log('Searching for:', searchQuery, 'in', location);
    console.log('Job types:', jobTypes);
    console.log('Work types:', workTypes);
  };

  const toggleJobType = (type: keyof typeof jobTypes) => {
    setJobTypes(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const toggleWorkType = (type: keyof typeof workTypes) => {
    setWorkTypes(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const getActiveFiltersCount = () => {
    const jobTypeCount = Object.values(jobTypes).filter(Boolean).length;
    const workTypeCount = Object.values(workTypes).filter(Boolean).length;
    return jobTypeCount + workTypeCount;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Career Hub</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Career Pathways Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Explore Career Paths</Text>

          {/* Career Selection Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.careerTabs}>
            {careerPaths.map((career) => {
              const Icon = careerIcons[career.icon] || Code;
              return (
                <TouchableOpacity
                  key={career.id}
                  style={[
                    styles.careerTab,
                    selectedCareerId === career.id && styles.careerTabActive
                  ]}
                  onPress={() => setSelectedCareerId(career.id)}
                >
                  <Icon
                    size={20}
                    color={selectedCareerId === career.id ? '#3b82f6' : '#64748b'}
                  />
                  <Text style={[
                    styles.careerTabText,
                    selectedCareerId === career.id && styles.careerTabTextActive
                  ]}>
                    {career.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Selected Career Details */}
          <View style={styles.careerCard}>
            <View style={styles.careerHeader}>
              <View style={styles.careerIconContainer}>
                <IconComponent size={32} color="#3b82f6" />
              </View>
              <View style={styles.careerHeaderText}>
                <Text style={styles.careerTitle}>{selectedCareer.title}</Text>
                <View style={styles.demandBadge}>
                  <TrendingUp size={14} color="#10b981" />
                  <Text style={styles.demandText}>{selectedCareer.marketDemand} Demand</Text>
                </View>
              </View>
            </View>

            <Text style={styles.careerDescription}>{selectedCareer.description}</Text>

            {/* Salary Range */}
            <View style={styles.infoRow}>
              <DollarSign size={18} color="#f59e0b" />
              <Text style={styles.infoLabel}>Salary Range:</Text>
              <Text style={styles.infoValue}>{selectedCareer.salaryRange}</Text>
            </View>

            {/* Required Skills */}
            <View style={styles.skillsSection}>
              <Text style={styles.subsectionTitle}>Key Skills Required</Text>
              <View style={styles.skillsGrid}>
                {selectedCareer.requiredSkills.slice(0, 6).map((skill, index) => (
                  <View key={index} style={styles.skillChip}>
                    <Text style={styles.skillName}>{skill.name}</Text>
                    <Text style={styles.skillLevel}>{skill.level}%</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Learning Path */}
            <View style={styles.learningSection}>
              <Text style={styles.subsectionTitle}>Learning Path</Text>
              {selectedCareer.learningPath.map((step, index) => (
                <View key={index} style={styles.learningStep}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Job Search Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Find Jobs</Text>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Search size={20} color="#64748b" />
              <TextInput
                style={styles.searchInput}
                placeholder="Job title or keyword"
                placeholderTextColor="#94a3b8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <View style={styles.locationRow}>
              <View style={styles.locationContainer}>
                <MapPin size={20} color="#64748b" />
                <TextInput
                  style={styles.locationInput}
                  placeholder="Location"
                  placeholderTextColor="#94a3b8"
                  value={location}
                  onChangeText={setLocation}
                />
              </View>

              <TouchableOpacity
                style={styles.filtersButton}
                onPress={() => setShowFilters(true)}
              >
                <SlidersHorizontal size={20} color="#64748b" />
                {getActiveFiltersCount() > 0 && (
                  <View style={styles.filterBadge} />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
              <Text style={styles.searchButtonText}>Search</Text>
            </TouchableOpacity>
          </View>

          {/* Filters Modal */}
          <Modal
            visible={showFilters}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setShowFilters(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Advanced Filters</Text>
                  <TouchableOpacity onPress={() => setShowFilters(false)}>
                    <Text style={styles.closeButton}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.filtersList}>
                  {/* Job Type Filter */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Job Type</Text>
                    <View style={styles.filterOptions}>
                      <TouchableOpacity
                        style={[styles.filterChip, jobTypes.partTime && styles.filterChipActive]}
                        onPress={() => toggleJobType('partTime')}
                      >
                        <Text style={[styles.filterChipText, jobTypes.partTime && styles.filterChipTextActive]}>
                          Part-time
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.filterChip, jobTypes.fullTime && styles.filterChipActive]}
                        onPress={() => toggleJobType('fullTime')}
                      >
                        <Text style={[styles.filterChipText, jobTypes.fullTime && styles.filterChipTextActive]}>
                          Full-time
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.filterChip, jobTypes.internship && styles.filterChipActive]}
                        onPress={() => toggleJobType('internship')}
                      >
                        <Text style={[styles.filterChipText, jobTypes.internship && styles.filterChipTextActive]}>
                          Internship
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Work Type Filter */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Work Type</Text>
                    <View style={styles.filterOptions}>
                      <TouchableOpacity
                        style={[styles.filterChip, workTypes.onSite && styles.filterChipActive]}
                        onPress={() => toggleWorkType('onSite')}
                      >
                        <Text style={[styles.filterChipText, workTypes.onSite && styles.filterChipTextActive]}>
                          On-site
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.filterChip, workTypes.online && styles.filterChipActive]}
                        onPress={() => toggleWorkType('online')}
                      >
                        <Text style={[styles.filterChipText, workTypes.online && styles.filterChipTextActive]}>
                          Online
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.filterChip, workTypes.hybrid && styles.filterChipActive]}
                        onPress={() => toggleWorkType('hybrid')}
                      >
                        <Text style={[styles.filterChipText, workTypes.hybrid && styles.filterChipTextActive]}>
                          Hybrid
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={styles.applyButton}
                    onPress={() => {
                      setShowFilters(false);
                      handleSearch();
                    }}
                  >
                    <Text style={styles.applyButtonText}>Apply Filters</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* Sample Job Listings */}
          <View style={styles.jobsList}>
            <Text style={styles.jobsHeader}>Popular Opportunities</Text>

            {[1, 2, 3].map((_, index) => (
              <View key={index} style={styles.jobCard}>
                <View style={styles.jobHeader}>
                  <View style={styles.companyLogo}>
                    <Briefcase size={24} color="#3b82f6" />
                  </View>
                  <View style={styles.jobHeaderText}>
                    <Text style={styles.jobTitle}>{selectedCareer.title}</Text>
                    <Text style={styles.companyName}>Tech Company {index + 1}</Text>
                  </View>
                </View>
                <View style={styles.jobDetails}>
                  <View style={styles.jobTag}>
                    <MapPin size={14} color="#64748b" />
                    <Text style={styles.jobTagText}>{location}</Text>
                  </View>
                  <View style={styles.jobTag}>
                    <Text style={styles.jobTagText}>Full-time</Text>
                  </View>
                  <View style={styles.jobTag}>
                    <Text style={styles.jobTagText}>Remote</Text>
                  </View>
                </View>
              </View>
            ))}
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
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  content: {
    flex: 1,
  },
  section: {
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  careerTabs: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  careerTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  careerTabActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  careerTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  careerTabTextActive: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  careerCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  careerHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  careerIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  careerHeaderText: {
    flex: 1,
    justifyContent: 'center',
  },
  careerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  demandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  demandText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#10b981',
  },
  careerDescription: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
  },
  skillsSection: {
    marginTop: 8,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  skillName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
  },
  skillLevel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3b82f6',
  },
  learningSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  learningStep: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1e293b',
  },
  locationContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
  },
  locationInput: {
    flex: 1,
    fontSize: 15,
    color: '#1e293b',
  },
  searchButton: {
    marginTop: 12,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  jobsList: {
    paddingHorizontal: 16,
  },
  jobsHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 12,
  },
  jobCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  jobHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  companyLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  jobHeaderText: {
    flex: 1,
    justifyContent: 'center',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  companyName: {
    fontSize: 14,
    color: '#64748b',
  },
  jobDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  jobTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  jobTagText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  locationRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 0,
  },
  filtersButton: {
    width: 50,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  closeButton: {
    fontSize: 24,
    color: '#64748b',
    fontWeight: '300',
  },
  filtersList: {
    padding: 16,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  filterChipTextActive: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  applyButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
});
