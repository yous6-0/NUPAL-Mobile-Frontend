import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Modal, ActivityIndicator, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, MapPin, Code, Brain, BarChart, Cloud, Briefcase, DollarSign, TrendingUp, SlidersHorizontal, FileText, Target } from 'lucide-react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { jobsApi } from '../services/api/jobsApi';
import { JobDto } from '../services/api/types/job.types';
import { useTheme } from '../contexts/ThemeContext';
import { dynamicSkillsApi } from '../services/api/dynamicSkillsApi';
import { DynamicSkillsProfileDto } from '../services/api/types/dynamicSkills.types';
import { SkillsDisplay } from '../components/Career/SkillsDisplay';
import { CareerCategoryBox } from '../components/Career/CareerCategoryBox';
import { CareerPathwaysDisplay } from '../components/Career/CareerPathwaysDisplay';
import { careerPaths, CareerPath } from '../data/careerData';

// Resume Analyzer
import { ResumeUploadCard } from '../components/Career/ResumeAnalyzer/ResumeUploadCard';
import { ResumeDisplay } from '../components/Career/ResumeAnalyzer/ResumeDisplay';
import { ResumeHistoryList } from '../components/Career/ResumeAnalyzer/ResumeHistoryList';
import * as resumeApi from '../services/api/resumeApi';
import type { ParsedResume, ResumeHistoryItem, JobFitHistoryItem, JobFitResult } from '../services/api/types/resume.types';

// Job Fit
import { JobFitForm } from '../components/Career/JobFit/JobFitForm';
import { JobFitReport } from '../components/Career/JobFit/JobFitReport';
import { JobFitHistoryList } from '../components/Career/JobFit/JobFitHistoryList';

type CareerTab = 'find-jobs' | 'resume' | 'job-fit';

export function CareerHubScreen() {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<CareerTab>('find-jobs');

  // ─── Find Jobs state ─────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('Cairo');
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [jobs, setJobs] = useState<JobDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openingJobId, setOpeningJobId] = useState<string | null>(null);

  // ─── Resume Analyzer state ───────────────────────
  const [resumeUploading, setResumeUploading] = useState(false);
  const [parsedResume, setParsedResume] = useState<ParsedResume | null>(null);
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeHistory, setResumeHistory] = useState<ResumeHistoryItem[]>([]);
  const [resumeHistoryLoading, setResumeHistoryLoading] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  // ─── Job Fit state ───────────────────────────────
  const [jobFitAnalyzing, setJobFitAnalyzing] = useState(false);
  const [jobFitData, setJobFitData] = useState<JobFitResult | null>(null);
  const [jobFitHistory, setJobFitHistory] = useState<JobFitHistoryItem[]>([]);
  const [jobFitHistoryLoading, setJobFitHistoryLoading] = useState(false);
  const [jobFitError, setJobFitError] = useState<string | null>(null);

  // State for dynamic filters
  const [availableLocations, setAvailableLocations] = useState<string[]>([]);
  const [availableJobTypes, setAvailableJobTypes] = useState<string[]>([]);
  const [availableWorkTypes, setAvailableWorkTypes] = useState<string[]>([]);

  // Filter selection states (using Sets for easier toggling of dynamic strings)
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedWorkTypes, setSelectedWorkTypes] = useState<string[]>([]);

  // Fetch filters on mount
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const filters = await jobsApi.getFilters();
        if (filters.locations) setAvailableLocations(filters.locations);
        if (filters.jobTypes) setAvailableJobTypes(filters.jobTypes);
        if (filters.workTypes) setAvailableWorkTypes(filters.workTypes);
      } catch (error) {
        console.error('Failed to fetch filters:', error);
        // Fallback defaults just in case
        setAvailableLocations(['Cairo', 'Giza', 'Alexandria']);
        setAvailableJobTypes(['Full Time', 'Part Time', 'Internship']);
        setAvailableWorkTypes(['On-site', 'Remote', 'Hybrid']);
      }
    };
    fetchFilters();
  }, []);

  // Skills and Career state
  const [skillsProfile, setSkillsProfile] = useState<DynamicSkillsProfileDto | null>(null);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [selectedCareer, setSelectedCareer] = useState<CareerPath | null>(null);
  const [showCareerModal, setShowCareerModal] = useState(false);

  // Fetch jobs when component mounts or search changes

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        const searchTerm = searchQuery.trim();

        // Pass first selected filter to API (or all if API supports arrays)
        // Wuzzuf scraping usually takes one value per param in simple URL construction,
        // but let's pass the first one for server-side search relevance.
        const activeJobType = selectedJobTypes.length > 0 ? selectedJobTypes[0] : undefined;
        const activeWorkType = selectedWorkTypes.length > 0 ? selectedWorkTypes[0] : undefined;

        const jobsData = await jobsApi.getJobs({
          what: searchTerm,
          where: location, // Main location filter is separate
          jobType: activeJobType,
          workType: activeWorkType,
        });

        let filteredJobs = jobsData;

        // Client-side filtering for multiple selections if API returns broader results
        if (selectedJobTypes.length > 0) {
          filteredJobs = filteredJobs.filter(job => {
            const contractTime = job.ContractTime?.toLowerCase() || '';
            return selectedJobTypes.some(type =>
              contractTime.includes(type.toLowerCase()) ||
              (type === 'Full Time' && contractTime.includes('full')) // handle deviations
            );
          });
        }

        if (selectedWorkTypes.length > 0) {
          filteredJobs = filteredJobs.filter(job => {
            const workType = job.WorkType?.toLowerCase() || '';
            return selectedWorkTypes.some(type =>
              workType.includes(type.toLowerCase())
            );
          });
        }

        setJobs(filteredJobs);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch jobs');
        console.error('Error fetching jobs:', err);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchJobs();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, location, selectedJobTypes, selectedWorkTypes]);

  // Fetch skills profile on mount
  useEffect(() => {
    const fetchSkills = async () => {
      setLoadingSkills(true);
      try {
        const profile = await dynamicSkillsApi.fetchDynamicSkillsProfile();
        setSkillsProfile(profile);
      } catch (error) {
        console.error('Error fetching skills:', error);
      } finally {
        setLoadingSkills(false);
      }
    };

    fetchSkills();
  }, []);

  // ─── Resume handlers ─────────────────────────────
  const loadResumeHistory = useCallback(async () => {
    setResumeHistoryLoading(true);
    try {
      const hist = await resumeApi.getResumeHistory();
      setResumeHistory(hist);
    } catch (e) {
      console.error('Failed to load resume history:', e);
    } finally {
      setResumeHistoryLoading(false);
    }
  }, []);

  const loadJobFitHistory = useCallback(async () => {
    setJobFitHistoryLoading(true);
    try {
      const hist = await resumeApi.getJobFitHistory();
      setJobFitHistory(hist);
    } catch (e) {
      console.error('Failed to load job fit history:', e);
    } finally {
      setJobFitHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'resume') loadResumeHistory();
    if (activeTab === 'job-fit') {
      loadResumeHistory(); // need resume list for selector
      loadJobFitHistory();
    }
  }, [activeTab, loadResumeHistory, loadJobFitHistory]);

  const handleResumeUpload = async (uri: string, fileName: string, mimeType: string) => {
    setResumeUploading(true);
    setResumeError(null);
    setResumeFileName(fileName);
    try {
      const result = await resumeApi.parseResume(uri, fileName, mimeType);
      setParsedResume(result.data);
      loadResumeHistory();
    } catch (e: any) {
      setResumeError(e.message || 'Failed to parse resume');
    } finally {
      setResumeUploading(false);
    }
  };

  const handleResumeHistorySelect = async (item: ResumeHistoryItem) => {
    setResumeFileName(item.fileName);
    try {
      const data = await resumeApi.getResumeById(item.id);
      setParsedResume(data);
    } catch (e: any) {
      setResumeError(e.message || 'Failed to load resume');
    }
  };

  const handleResumeDelete = async (id: string) => {
    try {
      await resumeApi.deleteResume(id);
      setResumeHistory(prev => prev.filter(r => r.id !== id));
    } catch { /* ignore */ }
  };

  // ─── Job Fit handlers ────────────────────────────
  const handleJobFitAnalyze = async (params: { jobUrl?: string; jobDescription?: string; resumeId?: string }) => {
    setJobFitAnalyzing(true);
    setJobFitError(null);
    try {
      const result = await resumeApi.analyzeJobFit(params);
      setJobFitData({
        ...result.analysis,
        id: result.id,
        jobDescriptionText: result.jobDescriptionText ?? null,
      });
      loadJobFitHistory();
    } catch (e: any) {
      setJobFitError(e.message || 'Failed to analyze job fit');
    } finally {
      setJobFitAnalyzing(false);
    }
  };

  const handleJobFitHistorySelect = async (item: JobFitHistoryItem) => {
    try {
      const result = await resumeApi.getJobFitById(item.id);
      setJobFitData({
        ...result.analysis,
        id: result.id,
        jobDescriptionText: result.jobDescriptionText ?? null,
        jobUrl: result.jobUrl,
      });
    } catch (e: any) {
      setJobFitError(e.message || 'Failed to load job fit result');
    }
  };

  const handleJobFitDelete = async (id: string) => {
    try {
      await resumeApi.deleteJobFit(id);
      setJobFitHistory(prev => prev.filter(j => j.id !== id));
      if (jobFitData?.id === id) setJobFitData(null);
    } catch { /* ignore */ }
  };

  const handleOpenJob = async (url: string, id: string) => {
    if (openingJobId) return;
    setOpeningJobId(id);
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.error("Couldn't load page", err);
    } finally {
      setTimeout(() => setOpeningJobId(null), 1000);
    }
  };

  const handleSearch = () => {
    setShowFilters(false);
  };

  const toggleJobType = (type: string) => {
    setSelectedJobTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const toggleWorkType = (type: string) => {
    setSelectedWorkTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const getActiveFiltersCount = () => {
    return selectedJobTypes.length + selectedWorkTypes.length;
  };

  // ─── Tab rendering helpers ───────────────────────
  const renderResumeTab = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
      {resumeError && (
        <View style={styles.errorContainer}><Text style={styles.errorText}>{resumeError}</Text></View>
      )}
      {parsedResume ? (
        <ResumeDisplay data={parsedResume} fileName={resumeFileName} onBack={() => setParsedResume(null)} />
      ) : (
        <>
          <ResumeUploadCard onFilePicked={handleResumeUpload} loading={resumeUploading} />
          <ResumeHistoryList
            history={resumeHistory}
            loading={resumeHistoryLoading}
            onSelect={handleResumeHistorySelect}
            onDelete={handleResumeDelete}
          />
        </>
      )}
    </ScrollView>
  );

  const renderJobFitTab = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
      {jobFitError && (
        <View style={styles.errorContainer}><Text style={styles.errorText}>{jobFitError}</Text></View>
      )}
      {jobFitData ? (
        <JobFitReport data={jobFitData} onBack={() => setJobFitData(null)} />
      ) : (
        <>
          <JobFitForm
            resumeHistory={resumeHistory}
            isAnalyzing={jobFitAnalyzing}
            onAnalyze={handleJobFitAnalyze}
          />
          <JobFitHistoryList
            history={jobFitHistory}
            loading={jobFitHistoryLoading}
            onSelect={handleJobFitHistorySelect}
            onDelete={handleJobFitDelete}
          />
        </>
      )}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Career Hub</Text>
      </View>

      {/* ─── Top Tab Bar ─── */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'find-jobs' && styles.tabActive]}
          onPress={() => setActiveTab('find-jobs')}
        >
          <Briefcase size={16} color={activeTab === 'find-jobs' ? '#3b82f6' : '#94a3b8'} />
          <Text style={[styles.tabText, activeTab === 'find-jobs' && styles.tabTextActive]}>Find Jobs</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'resume' && styles.tabActive]}
          onPress={() => setActiveTab('resume')}
        >
          <FileText size={16} color={activeTab === 'resume' ? '#3b82f6' : '#94a3b8'} />
          <Text style={[styles.tabText, activeTab === 'resume' && styles.tabTextActive]}>Resume</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'job-fit' && styles.tabActive]}
          onPress={() => setActiveTab('job-fit')}
        >
          <Target size={16} color={activeTab === 'job-fit' ? '#3b82f6' : '#94a3b8'} />
          <Text style={[styles.tabText, activeTab === 'job-fit' && styles.tabTextActive]}>Job Match</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'resume' && renderResumeTab()}
      {activeTab === 'job-fit' && renderJobFitTab()}
      {activeTab === 'find-jobs' && (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>
            Find your <Text style={styles.heroTitleAccent}>dream jobs</Text>
          </Text>
          <View style={styles.underline} />
          <Text style={styles.heroSubtitle}>Find real opportunities at top companies</Text>
        </View>
        {/* Skills Section Removed */}

        {/* Career Pathways Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Explore Career Paths</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.careerCategoriesContainer}
          >
            {careerPaths.map((career) => (
              <View key={career.id} style={styles.careerCategoryWrapper}>
                <CareerCategoryBox
                  id={career.id}
                  title={career.title}
                  iconName={career.icon}
                  isSelected={selectedCareer?.id === career.id}
                  onPress={() => {
                    setSelectedCareer(career);
                    setShowCareerModal(true);
                  }}
                />
              </View>
            ))}
          </ScrollView>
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
              {/* Location Picker Trigger */}
              <TouchableOpacity
                style={styles.locationContainer}
                onPress={() => setShowLocationPicker(true)}
              >
                <MapPin size={20} color="#64748b" />
                <Text style={[styles.locationInput, { color: location ? '#1e293b' : '#94a3b8' }]}>
                  {location || 'Select Location'}
                </Text>
              </TouchableOpacity>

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
          </View>

          {/* Location Picker Modal */}
          <Modal
            visible={showLocationPicker}
            animationType="fade"
            transparent={true}
            onRequestClose={() => setShowLocationPicker(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={[styles.modalContent, { maxHeight: 300 }]}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Select Location</Text>
                  <TouchableOpacity onPress={() => setShowLocationPicker(false)}>
                    <Text style={styles.closeButton}>✕</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView style={styles.locationList}>
                  <TouchableOpacity
                    style={[
                      styles.locationOption,
                      location === '' && styles.locationOptionSelected
                    ]}
                    onPress={() => {
                      setLocation('');
                      setShowLocationPicker(false);
                    }}
                  >
                    <MapPin size={18} color={location === '' ? '#3b82f6' : '#64748b'} />
                    <Text style={[
                      styles.locationOptionText,
                      location === '' && styles.locationOptionTextSelected
                    ]}>
                      All Locations
                    </Text>
                    {location === '' && <View style={styles.checkmark} />}
                  </TouchableOpacity>

                  {availableLocations.map((loc) => (
                    <TouchableOpacity
                      key={loc}
                      style={[
                        styles.locationOption,
                        location === loc && styles.locationOptionSelected
                      ]}
                      onPress={() => {
                        setLocation(loc);
                        setShowLocationPicker(false);
                      }}
                    >
                      <MapPin size={18} color={location === loc ? '#3b82f6' : '#64748b'} />
                      <Text style={[
                        styles.locationOptionText,
                        location === loc && styles.locationOptionTextSelected
                      ]}>
                        {loc}
                      </Text>
                      {location === loc && (
                        <View style={styles.checkmark} />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
          </Modal>

          {/* Filters Modal */}
          <Modal
            visible={showFilters}
            animationType="fade" // Changed from slide to fade for static backdrop
            transparent={true}
            onRequestClose={() => setShowFilters(false)}
          >
            <View style={styles.modalOverlay}>
              <View
                style={styles.modalContent}
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Advanced Filters</Text>
                  <TouchableOpacity onPress={() => setShowFilters(false)}>
                    <Text style={styles.closeButton}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.filtersList}>
                  {/* Job Type Filter */}
                  {/* Job Type Filter */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Job Type</Text>
                    <View style={styles.filterOptions}>
                      {availableJobTypes.map((type) => (
                        <TouchableOpacity
                          key={type}
                          style={[styles.filterChip, selectedJobTypes.includes(type) && styles.filterChipActive]}
                          onPress={() => toggleJobType(type)}
                        >
                          <Text style={[styles.filterChipText, selectedJobTypes.includes(type) && styles.filterChipTextActive]}>
                            {type}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* Work Type Filter */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Work Type</Text>
                    <View style={styles.filterOptions}>
                      {availableWorkTypes.map((type) => (
                        <TouchableOpacity
                          key={type}
                          style={[styles.filterChip, selectedWorkTypes.includes(type) && styles.filterChipActive]}
                          onPress={() => toggleWorkType(type)}
                        >
                          <Text style={[styles.filterChipText, selectedWorkTypes.includes(type) && styles.filterChipTextActive]}>
                            {type}
                          </Text>
                        </TouchableOpacity>
                      ))}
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

          {/* Job Listings */}
          <View style={styles.jobsList}>
            <Text style={styles.jobsHeader}>
              {loading ? 'Searching...' : jobs.length > 0 ? `Found ${jobs.length} Opportunities` : 'No Jobs Found'}
            </Text>

            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            )}

            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {!loading && !error && jobs.length === 0 && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No jobs found. Try adjusting your search or filters.</Text>
              </View>
            )}

            {!loading && jobs.map((job) => (
              <TouchableOpacity
                key={job.Id}
                style={[styles.jobCard, openingJobId === job.Id && { opacity: 0.7 }]}
                disabled={!!openingJobId}
                onPress={() => {
                  if (job.RedirectUrl) {
                    handleOpenJob(job.RedirectUrl, job.Id);
                  }
                }}
              >
                <View style={styles.jobHeader}>
                  <View style={styles.companyLogo}>
                    <Briefcase size={24} color="#3b82f6" />
                  </View>
                  <View style={styles.jobHeaderText}>
                    <Text style={styles.jobTitle}>{job.Title}</Text>
                    <Text style={styles.companyName}>{job.CompanyName}</Text>
                  </View>
                </View>
                {job.Description && (
                  <Text style={styles.jobDescription} numberOfLines={2}>
                    {job.Description}
                  </Text>
                )}
                <View style={styles.jobDetails}>
                  <View style={styles.jobTag}>
                    <MapPin size={14} color="#64748b" />
                    <Text style={styles.jobTagText}>{job.Location}</Text>
                  </View>
                  {job.ContractTime && (
                    <View style={styles.jobTag}>
                      <Text style={styles.jobTagText}>
                        {job.ContractTime.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Text>
                    </View>
                  )}
                  {job.WorkType && (
                    <View style={styles.jobTag}>
                      <Text style={styles.jobTagText}>
                        {job.WorkType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Text>
                    </View>
                  )}
                </View>
                {(job.SalaryMin || job.SalaryMax) && (
                  <View style={styles.salaryContainer}>
                    <DollarSign size={14} color="#10b981" />
                    <Text style={styles.salaryText}>
                      {job.SalaryMin && job.SalaryMax
                        ? `${job.SalaryMin.toLocaleString()} - ${job.SalaryMax.toLocaleString()}`
                        : job.SalaryMin
                          ? `From ${job.SalaryMin.toLocaleString()}`
                          : `Up to ${job.SalaryMax?.toLocaleString()}`}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView >
      )}

      {/* Career Details Modal */}
      < Modal
        visible={showCareerModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCareerModal(false)
        }
      >
        <View style={styles.careerModalOverlay}>
          <View style={styles.careerModalContent}>
            <View style={styles.careerModalHeader}>
              <TouchableOpacity onPress={() => setShowCareerModal(false)}>
                <Text style={styles.careerModalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {selectedCareer && (
                <CareerPathwaysDisplay
                  career={selectedCareer}
                  studentProfile={skillsProfile}
                  onViewJobs={() => {
                    setShowCareerModal(false);
                    setSearchQuery(selectedCareer.title);
                  }}
                />
              )}
            </ScrollView>
          </View>
        </View>
      </Modal >
    </SafeAreaView >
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
    borderBottomWidth: 0,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#3b82f6',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
  },
  tabTextActive: {
    color: '#3b82f6',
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
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    gap: 12,
  },
  locationOptionSelected: {
    backgroundColor: '#eff6ff',
  },
  locationOptionText: {
    flex: 1,
    fontSize: 16,
    color: '#475569',
    fontWeight: '500',
  },
  locationOptionTextSelected: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  checkmark: {
    width: 6,
    height: 12,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: '#3b82f6',
    transform: [{ rotate: '45deg' }],
  },
  searchButton: {
    marginTop: 12,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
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
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  errorContainer: {
    padding: 20,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#dc2626',
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#64748b',
    textAlign: 'center',
    fontSize: 14,
  },
  jobDescription: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
    marginBottom: 12,
  },
  salaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  salaryText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    fontSize: 20,
    color: '#64748b',
    padding: 4,
  },
  filtersList: {
    padding: 16,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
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
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  filterChipText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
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
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingSkillsContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
  },
  careerCategoriesContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },
  careerCategoryWrapper: {
    width: 140,
  },
  careerModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  careerModalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  careerModalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  careerModalClose: {
    fontSize: 28,
    color: '#64748b',
    fontWeight: '300',
  },
  heroSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
    marginTop: 8,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  heroTitleAccent: {
    color: '#3b82f6',
  },
  underline: {
    height: 3,
    backgroundColor: '#3b82f6',
    width: 140, // Approximate width of "dream jobs"
    alignSelf: 'flex-start',
    marginLeft: 130, // Approximate offset to align with "dream jobs"
    marginBottom: 8,
    borderRadius: 2,
    transform: [{ rotate: '-2deg' }], // Stylized tilt
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#64748b',
    lineHeight: 24,
  },
  locationList: {
    paddingVertical: 8,
  },
});
