import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Modal,
    Platform,
    ActivityIndicator,
} from 'react-native';
import {
    Search, Check, ChevronRight, ChevronLeft,
    Star, Eye, Database, BookOpen, Users,
    Clock, CalendarDays, Compass,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { getEligibleCoursesForStudent, getStudentLevel } from '../../utils/eligibilityEngine';
import { useAuth } from '../../auth/AuthContext';
import { schedulingApi, RecommendationRequestPayload, CourseMapping } from '../../services/api/schedulingApi';
import { apiClient as baseClient } from '../../services/api/baseClient';
import {
    SchedulePreferences,
    DayOfWeek,
    RecommendationResult,
    CourseSession,
} from '../../types/scheduling';
import { ScheduleGridView } from '../../components/Scheduling/ScheduleGridView';
import { CourseDetailModal } from '../../components/Scheduling/CourseDetailModal';
import { saveDraft, loadDraft, clearDraft } from '../../utils/schedulePrefs';

// ── Constants ──────────────────────────────────────────────────────────────
const DAYS: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const LEVELS: { id: 'FR' | 'JR' | 'SO' | 'SR' | 'ALL'; label: string; desc: string }[] = [
    { id: 'FR', label: 'Freshman', desc: 'Level 1 (1st year)' },
    { id: 'SO', label: 'Sophomore',desc: 'Level 2 (2nd year)' },
    { id: 'JR', label: 'Junior',   desc: 'Level 3 (3rd year)' },
    { id: 'SR', label: 'Senior',   desc: 'Level 4 (4th year)' },
    { id: 'ALL', label: 'All Levels', desc: 'Search all block levels' },
];

const DEFAULT_PREFS: SchedulePreferences = {
    level:               'ALL',
    preferredDays:       [],
    numPreferredDays:    6,
    dayMode:             'count',
    maxDaysPerWeek:      6,
    maxGapHours:         6,
    earliestTime:        '08:30',
    latestTime:          '18:30',
    preferredInstructors:[],
    scheduleType:        'balanced',
    hideCompleted:       true,
};

// ── Main Component ─────────────────────────────────────────────────────────
export default function SmartRecommendationScreen() {
    const { colors } = useTheme();
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const modalPaddingTop = Math.max(insets.top, Platform.OS === 'ios' ? 50 : 0);

    // Step:  0=DataSource  1=Courses  2=Preferences  3=Results
    const [step,          setStep]          = useState<0 | 1 | 2 | 3>(0);
    const [useMyData,     setUseMyData]     = useState<boolean | null>(null);
    const [query,         setQuery]         = useState('');
    const [instrQuery,    setInstrQuery]    = useState('');
    const [selectedNames, setSelectedNames] = useState<string[]>([]);
    const [prefs,         setPrefs]         = useState<SchedulePreferences>(DEFAULT_PREFS);
    const [results,       setResults]       = useState<RecommendationResult[]>([]);
    const [computing,     setComputing]     = useState(false);
    const [previewBlock,  setPreviewBlock]  = useState<CourseSession[] | null>(null);
    const [previewCourse, setPreviewCourse] = useState<CourseSession | null>(null);
    
    const [resultFilterCourse, setResultFilterCourse] = useState<string | null>(null);
    const [lastParams, setLastParams] = useState<string | null>(null);
    const [draftLoaded, setDraftLoaded] = useState(false);

    // ── Backend-fetched data ──────────────────────────
    const [allCourseNames, setAllCourseNames] = useState<string[]>([]);
    const [instructorsData, setInstructorsData] = useState<{tas: string[], doctors: string[]}>({tas: [], doctors: []});
    const [topN, setTopN] = useState(5);
    const [courseMappings, setCourseMappings] = useState<CourseMapping[]>([]);
    const [rlRecommendedNames, setRlRecommendedNames] = useState<string[]>([]);
    const [activeSemester, setActiveSemester] = useState<string | null>(null);

    // Initialize course mappings and RL recommendations
    useEffect(() => {
        schedulingApi.getCourseMappings().then(setCourseMappings).catch(() => {});
        schedulingApi.getActiveSemester().then(setActiveSemester).catch(() => {});

        // Resolve student ID — try multiple paths (PascalCase & camelCase)
        const sd = user?.studentData as any;
        const studentId = sd?.Account?.Id || sd?.Account?.id || sd?.account?.id || sd?.account?.Id || user?.id;

        console.log('[SmartRec] Student ID resolved:', studentId);
        console.log('[SmartRec] studentData keys:', sd ? Object.keys(sd) : 'null');
        console.log('[SmartRec] Account keys:', sd?.Account ? Object.keys(sd.Account) : (sd?.account ? Object.keys(sd.account) : 'null'));

        if (studentId) {
            // Match web: add targetTrack & objectiveProfile query params
            const params = new URLSearchParams({
                targetTrack: 'general',
                objectiveProfile: 'balanced',
            });
            const endpoint = `/api/students/${studentId}/rl-recommendation?${params.toString()}`;
            console.log('[SmartRec] Fetching RL from:', endpoint);

            baseClient.get(endpoint)
                .then((res: any) => {
                    console.log('[SmartRec] RL API response:', JSON.stringify(res).slice(0, 500));
                    if (res && res.courses && Array.isArray(res.courses)) {
                        const recommendedList = Array.from(new Set(
                            res.courses.map((c: any) => typeof c === 'string' ? c : c.id || c.name || c.courseId)
                        ));
                        console.log('[SmartRec] RL recommended courses:', recommendedList.length, recommendedList.slice(0, 5));
                        setRlRecommendedNames(recommendedList as string[]);
                        // If we haven't loaded a draft with advisorSelectedNames, populate from RL
                        if (useMyData && !draftLoaded) setSelectedNames(recommendedList as string[]);
                    } else {
                        console.log('[SmartRec] RL response missing courses array. Keys:', res ? Object.keys(res) : 'null');
                    }
                })
                .catch(e => console.log('[SmartRec] RL Fetch Error:', e));
        } else {
            console.log('[SmartRec] No student ID found, skipping RL fetch');
        }
    }, [user]);

    // Load Draft on Mount
    useEffect(() => {
        loadDraft().then(draft => {
            if (draft) {
                if (draft.useMyData !== undefined && draft.useMyData !== null) setUseMyData(draft.useMyData);
                if (draft.prefs) setPrefs(draft.prefs as SchedulePreferences);
                
                if (draft.useMyData === true && draft.advisorSelectedNames) {
                    setSelectedNames(draft.advisorSelectedNames);
                } else if (draft.useMyData === false && draft.manualSelectedNames) {
                    setSelectedNames(draft.manualSelectedNames);
                }
            }
            setDraftLoaded(true);
        });
    }, []);

    // Save Draft on Change
    useEffect(() => {
        if (draftLoaded && useMyData !== null) {
            saveDraft({
                useMyData,
                prefs,
                manualSelectedNames: useMyData === false ? selectedNames : undefined,
                advisorSelectedNames: useMyData === true ? selectedNames : undefined,
            });
        }
    }, [useMyData, prefs, selectedNames, draftLoaded]);

    useEffect(() => {
        const lvl = prefs.level && prefs.level !== 'ALL' ? prefs.level : undefined;
        schedulingApi.getCourseNames(lvl)
            .then(names => setAllCourseNames(names))
            .catch(e => console.warn('Failed to load course metadata:', e));
    }, [prefs.level]);

    useEffect(() => {
        if (step === 2) {
            const lvl = prefs.level && prefs.level !== 'ALL' ? prefs.level : undefined;
            schedulingApi.getCategorizedInstructors(selectedNames, lvl)
                .then(data => setInstructorsData(data))
                .catch(e => console.warn('Failed to load instructors:', e));
        }
    }, [step, selectedNames, prefs.level]);

    // Compute Eligible Courses natively using the Eligibility Engine
    const eligibleCourses = useMemo(() => {
        const student = user?.studentData as any;
        const semesters = student?.Education?.Semesters || student?.education?.semesters;
        if (!semesters) return [];
        const passedCourses = semesters.flatMap((s: any) => s.Courses || s.courses);
        const mapped = passedCourses.map((c: any) => ({
            CourseId: c.CourseId || c.courseId,
            CourseName: c.CourseName || c.courseName,
            Grade: c.Grade || c.grade,
            Credit: c.Credit || c.credit
        }));
        return getEligibleCoursesForStudent(mapped, 'general');
    }, [user]);

    const completedCourseBlockNames = useMemo(() => {
        const student = user?.studentData as any;
        const semesters = student?.Education?.Semesters || student?.education?.semesters;
        if (!semesters) return [];
        const passedCourses = semesters.flatMap((s: any) => s.Courses || s.courses);
        const blockNames = new Set<string>();

        passedCourses.forEach((c: any) => {
            const cid = c.CourseId || c.courseId;
            const cname = c.CourseName || c.courseName;
            if (cid) blockNames.add(cid.toLowerCase().trim());
            if (cname) blockNames.add(cname.toLowerCase().trim());
            const mapping = courseMappings.find(m =>
                m.courseCode?.toLowerCase().trim() === cid?.toLowerCase().trim() ||
                m.policyName?.toLowerCase().trim() === cname?.toLowerCase().trim()
            );
            if (mapping) {
                if (mapping.policyName) blockNames.add(mapping.policyName.toLowerCase().trim());
                mapping.blockNames?.forEach(bn => blockNames.add(bn.toLowerCase().trim()));
                mapping.academicPlanNames?.forEach(an => blockNames.add(an.toLowerCase().trim()));
                mapping.trackNames?.forEach(tn => blockNames.add(tn.toLowerCase().trim()));
                if (mapping.courseCode) blockNames.add(mapping.courseCode.toLowerCase().trim());
            }
        });
        return Array.from(blockNames);
    }, [user, courseMappings]);

    const displayCoursesByCategory = useMemo(() => {
        const q = query.toLowerCase().trim();
        const grouped: Record<string, string[]> = {};

        if (useMyData === true) {
            // Sync with My Advisor: Show only RL Recommendations
            if (rlRecommendedNames.length > 0) {
                const rlFiltered = q ? rlRecommendedNames.filter(n => n.toLowerCase().includes(q)) : [...rlRecommendedNames];
                if (rlFiltered.length > 0) grouped['Recommended for You'] = rlFiltered;
            }
        } else {
            // Custom Configuration: Show All Available Courses
            const pool = allCourseNames;
            const filtered = q ? pool.filter(n => n.toLowerCase().includes(q)) : pool;
            if (filtered.length > 0) grouped['All Available Courses'] = filtered;
        }

        // Apply hideCompleted filter
        if (prefs.hideCompleted) {
            const finalGrouped: Record<string, string[]> = {};
            Object.entries(grouped).forEach(([cat, names]) => {
                const filteredNames = names.filter(n => !completedCourseBlockNames.includes(n.toLowerCase().trim()));
                if (filteredNames.length > 0) finalGrouped[cat] = filteredNames;
            });
            return finalGrouped;
        }

        return grouped;
    }, [useMyData, allCourseNames, query, rlRecommendedNames, prefs.hideCompleted, completedCourseBlockNames]);

    // Auto-update Level if My Data is selected
    useEffect(() => {
        if (useMyData) {
            setPrefs(p => ({ ...p, level: 'ALL' }));
        }
    }, [useMyData]);

    const displayInstructors = useMemo(() => {
        const q = instrQuery.toLowerCase().trim();
        const rawDocs = Array.isArray(instructorsData?.doctors) ? instructorsData.doctors : [];
        const rawTas = Array.isArray(instructorsData?.tas) ? instructorsData.tas : (Array.isArray((instructorsData as any)?.tAs) ? (instructorsData as any).tAs : []);
        const docs = q ? rawDocs.filter((i: string) => i.toLowerCase().includes(q)) : rawDocs;
        const tas = q ? rawTas.filter((i: string) => i.toLowerCase().includes(q)) : rawTas;
        return { docs, tas };
    }, [instructorsData, instrQuery]);

    // ── Handlers ───────────────────────────────────────────────────────────
    const toggleCourseName = (name: string) =>
        setSelectedNames(p => p.includes(name) ? p.filter(x => x !== name) : [...p, name]);

    const toggleDay = (d: DayOfWeek) =>
        setPrefs(p => ({
            ...p,
            preferredDays: p.preferredDays.includes(d)
                ? p.preferredDays.filter(x => x !== d)
                : [...p.preferredDays, d],
        }));

    const toggleInstructor = (i: string) =>
        setPrefs(p => ({
            ...p,
            preferredInstructors: p.preferredInstructors.includes(i)
                ? p.preferredInstructors.filter(x => x !== i)
                : [...p.preferredInstructors, i],
        }));

    const handleGetRecommendations = useCallback(async () => {
        setComputing(true);
        setStep(3);
        const currentParams = JSON.stringify({ useMyData, selectedNames, prefs });
        setLastParams(currentParams);
        
        try {
            const isDefaultPrefs = JSON.stringify({ ...prefs, level: 'ALL' }) === JSON.stringify({ ...DEFAULT_PREFS, level: 'ALL' });
            const payload: RecommendationRequestPayload = {
                MatchCoursesOnly: isDefaultPrefs,
                Preferences: {
                    level:                prefs.level,
                    preferredDays:        prefs.preferredDays,
                    numPreferredDays:     prefs.numPreferredDays,
                    dayMode:              prefs.dayMode,
                    maxDaysPerWeek:       prefs.maxDaysPerWeek,
                    maxGapHours:          prefs.maxGapHours,
                    earliestTime:         prefs.earliestTime,
                    latestTime:           prefs.latestTime,
                    preferredInstructors: prefs.preferredInstructors,
                    scheduleType:         prefs.scheduleType,
                },
                DesiredCourseNames: selectedNames,
                TopN: topN,
            };
            const res = await schedulingApi.getRecommendations(payload);
            setResults(res);
        } catch (e) {
            console.warn('Recommender error:', e);
            setResults([]);
        } finally {
            setComputing(false);
        }
    }, [prefs, selectedNames, topN, useMyData]);

    const isDirty = lastParams !== null && lastParams !== JSON.stringify({ useMyData, selectedNames, prefs });

    const displayedResults = useMemo(() => {
        if (!resultFilterCourse) return results;
        return results.filter(r => r.block.courses.some(c => c.courseName === resultFilterCourse || c.courseId === resultFilterCourse));
    }, [results, resultFilterCourse]);

    useEffect(() => {
        if (step === 3 && !computing) {
            handleGetRecommendations();
        }
    }, [topN]);

    const handleReset = () => {
        setStep(0);
        setUseMyData(null);
        setSelectedNames([]);
        setPrefs(DEFAULT_PREFS);
        setResults([]);
        setQuery('');
        setInstrQuery('');
        setTopN(5);
        setLastParams(null);
        clearDraft();
    };

    const handleRegister = async (block: any) => {
        try {
            const studentId = user?.studentData?.Account?.Id || '';
            const studentName = user?.studentData?.Account?.Name || 'Unknown';
            const studentEmail = user?.studentData?.Account?.Email || '';
            await schedulingApi.registerSchedule({
                studentId,
                studentName,
                studentEmail,
                selectedBlock: block,
                isFromRecommendation: true,
                isFromRl: useMyData === true,
                isModified: false,
            });
            alert('Schedule registered successfully!');
        } catch (e) {
            console.warn('Register error:', e);
            alert('Failed to register schedule.');
        }
    };

    // ── Score badge color ──────────────────────────────────────────────────
    const scoreColor = (score: number) =>
        score >= 70 ? '#10b981' : score >= 45 ? '#f59e0b' : '#ef4444';

    // ── Step header ────────────────────────────────────────────────────────
    const renderStepHeader = () => (
        <View style={[styles.stepHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            {[0, 1, 2, 3].map(s => (
                <React.Fragment key={s}>
                    <View style={[styles.stepDot, { backgroundColor: step >= s ? colors.primary : colors.border }]}>
                        <Text style={[styles.stepDotText, { color: step >= s ? '#fff' : colors.muted }]}>{s + 1}</Text>
                    </View>
                    {s < 3 && <View style={[styles.stepLine, { backgroundColor: step > s ? colors.primary : colors.border }]} />}
                </React.Fragment>
            ))}
        </View>
    );

    // ── STEP 0 — Data source ───────────────────────────────────────────────
    const renderStep0 = () => (
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={[styles.stepTitle, { color: colors.text }]}>Choose Data Source</Text>
            <Text style={[styles.stepSub, { color: colors.muted }]}>
                How would you like to select courses for your recommendation?
            </Text>

            {/* Data source cards */}
            <Text style={[styles.prefLabel, { color: colors.text, marginTop: 12 }]}>Course Source</Text>

            <TouchableOpacity
                style={[styles.sourceCard, {
                    backgroundColor: colors.card,
                    borderColor: useMyData === true ? colors.primary : colors.border,
                    borderWidth: useMyData === true ? 2 : 1,
                }]}
                onPress={() => {
                    setUseMyData(true);
                    // Auto-fill selected courses from RL recommendations (matching web behavior)
                    if (selectedNames.length === 0 && rlRecommendedNames.length > 0) {
                        setSelectedNames([...rlRecommendedNames]);
                    }
                }}
                activeOpacity={0.8}
            >
                <View style={[styles.sourceIconWrap, { backgroundColor: colors.primary + '18' }]}>
                    <Database size={26} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.sourceTitle, { color: colors.text }]}>Sync with My Advisor</Text>
                    <Text style={[styles.sourceDesc, { color: colors.muted }]}>
                        Auto-fill courses based on your recent advisor discussion.
                    </Text>
                </View>
                {useMyData === true && (
                    <View style={[styles.sourceCheck, { backgroundColor: colors.primary }]}>
                        <Check size={14} color="#fff" />
                    </View>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.sourceCard, {
                    backgroundColor: colors.card,
                    borderColor: useMyData === false ? colors.primary : colors.border,
                    borderWidth: useMyData === false ? 2 : 1,
                }]}
                onPress={() => setUseMyData(false)}
                activeOpacity={0.8}
            >
                <View style={[styles.sourceIconWrap, { backgroundColor: '#f59e0b18' }]}>
                    <BookOpen size={26} color="#f59e0b" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.sourceTitle, { color: colors.text }]}>Custom Configuration</Text>
                    <Text style={[styles.sourceDesc, { color: colors.muted }]}>
                        Manually select courses from the full university catalog.
                    </Text>
                </View>
                {useMyData === false && (
                    <View style={[styles.sourceCheck, { backgroundColor: colors.primary }]}>
                        <Check size={14} color="#fff" />
                    </View>
                )}
            </TouchableOpacity>

            {/* Level picker - ONLY SHOW IF BROWSING ALL */}
            {!useMyData && useMyData !== null && (
                <>
                    <Text style={[styles.prefLabel, { color: colors.text, marginTop: 24 }]}>Your Academic Level</Text>
                    <View style={styles.chipRow}>
                        {LEVELS.map(l => {
                            const on = prefs.level === l.id;
                            return (
                                <TouchableOpacity
                                    key={l.id}
                                    style={[styles.chip, { backgroundColor: on ? colors.primary : colors.card, borderColor: on ? colors.primary : colors.border }]}
                                    onPress={() => setPrefs(p => ({ ...p, level: l.id }))}
                                >
                                    <Text style={[styles.chipText, { color: on ? '#fff' : colors.text }]}>
                                        {l.label}
                                    </Text>
                                    <Text style={[styles.chipSub, { color: on ? 'rgba(255,255,255,0.75)' : colors.muted }]}>
                                        {l.desc}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </>
            )}

            <View style={{ height: 80 }} />
        </ScrollView>
    );

    // ── STEP 1 — Course selection ──────────────────────────────────────────
    const renderStep1 = () => (
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={[styles.stepTitle, { color: colors.text }]}>
                {useMyData ? 'Recommended Courses' : 'Select Courses'}
            </Text>
            <Text style={[styles.stepSub, { color: colors.muted }]}>
                {useMyData
                    ? "These are the courses recommended for you by the RL engine. Pick the ones you want."
                    : 'Choose courses you want included in your schedule.'}
            </Text>

            {useMyData && (
                <View style={[styles.infoBanner, { backgroundColor: colors.primary + '14', borderColor: colors.primary + '40' }]}>
                    <Database size={14} color={colors.primary} />
                    <Text style={[styles.infoBannerText, { color: colors.primary }]}>
                        Showing {rlRecommendedNames.length} recommended courses for you
                    </Text>
                </View>
            )}

            <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Search size={16} color={colors.muted} />
                <TextInput
                    style={[styles.searchInput, { color: colors.text }]}
                    placeholder="Search courses…"
                    placeholderTextColor={colors.muted}
                    value={query}
                    onChangeText={setQuery}
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={() => setQuery('')}>
                        <Text style={[styles.clearBtn, { color: colors.muted }]}>✕</Text>
                    </TouchableOpacity>
                )}
            </View>

            <TouchableOpacity 
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, alignSelf: 'flex-start' }}
                onPress={() => setPrefs(p => ({ ...p, hideCompleted: !p.hideCompleted }))}
                activeOpacity={0.7}
            >
                <View style={[styles.checkbox, { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: prefs.hideCompleted ? colors.primary : colors.border, backgroundColor: prefs.hideCompleted ? colors.primary : 'transparent' }]}>
                    {prefs.hideCompleted && <Check size={12} color="#fff" />}
                </View>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '500' }}>Hide completed courses</Text>
            </TouchableOpacity>

            {Object.keys(displayCoursesByCategory).length === 0 && (
                <Text style={[styles.emptyMsg, { color: colors.muted }]}>No courses match your search.</Text>
            )}

            {Object.entries(displayCoursesByCategory).map(([category, names]) => (
                <View key={category} style={{ marginBottom: 20 }}>
                    <Text style={[styles.prefLabel, { color: colors.text, marginBottom: 12 }]}>{category}</Text>
                    {names.map(name => {
                        const selected = selectedNames.includes(name);
                        return (
                            <TouchableOpacity
                                key={name}
                                style={[styles.courseItem, { backgroundColor: colors.card, borderColor: selected ? colors.primary : colors.border }]}
                                onPress={() => toggleCourseName(name)}
                            >
                                <View style={[styles.checkbox, {
                                    borderColor: selected ? colors.primary : colors.border,
                                    backgroundColor: selected ? colors.primary : 'transparent',
                                }]}>
                                    {selected && <Check size={12} color="#fff" />}
                                </View>
                                <Text style={[styles.courseItemName, { color: colors.text }]}>{name}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            ))}
            <View style={{ height: 80 }} />
        </ScrollView>
    );

    // ── STEP 2 — Preferences ───────────────────────────────────────────────
    const renderStep2 = () => (
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={[styles.stepTitle, { color: colors.text }]}>Your Preferences</Text>
            <Text style={[styles.stepSub, { color: colors.muted }]}>All fields are optional — skip any you don't care about.</Text>

            {/* ── Instructors ── */}
            <View style={styles.prefSection}>
                <View style={styles.prefLabelRow}>
                    <Users size={15} color={colors.primary} />
                    <Text style={[styles.prefLabel, { color: colors.text, marginTop: 0 }]}>Preferred Instructors</Text>
                </View>
                <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border, marginBottom: 10 }]}>
                    <Search size={14} color={colors.muted} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text, fontSize: 13 }]}
                        placeholder="Search instructors…"
                        placeholderTextColor={colors.muted}
                        value={instrQuery}
                        onChangeText={setInstrQuery}
                    />
                    {instrQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setInstrQuery('')}>
                            <Text style={[styles.clearBtn, { color: colors.muted }]}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>
                {(displayInstructors.docs?.length ?? 0) > 0 && (
                    <>
                        <Text style={[styles.prefSubLabel, { color: colors.muted, marginTop: 8 }]}>Doctors</Text>
                        <View style={styles.chipRow}>
                            {displayInstructors.docs?.slice(0, 20).map((instr: string) => {
                                const on = prefs.preferredInstructors.includes(instr);
                                return (
                                    <TouchableOpacity
                                        key={instr}
                                        style={[styles.smallChip, { backgroundColor: on ? colors.primary : colors.card, borderColor: on ? colors.primary : colors.border }]}
                                        onPress={() => toggleInstructor(instr)}
                                    >
                                        <Text style={[styles.smallChipText, { color: on ? '#fff' : colors.text }]}>{instr}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </>
                )}
                {(displayInstructors.tas?.length ?? 0) > 0 && (
                    <>
                        <Text style={[styles.prefSubLabel, { color: colors.muted, marginTop: 8 }]}>Teaching Assistants</Text>
                        <View style={styles.chipRow}>
                            {displayInstructors.tas?.slice(0, 20).map((instr: string) => {
                                const on = prefs.preferredInstructors.includes(instr);
                                return (
                                    <TouchableOpacity
                                        key={instr}
                                        style={[styles.smallChip, { backgroundColor: on ? colors.primary : colors.card, borderColor: on ? colors.primary : colors.border }]}
                                        onPress={() => toggleInstructor(instr)}
                                    >
                                        <Text style={[styles.smallChipText, { color: on ? '#fff' : colors.text }]}>{instr}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </>
                )}
                {prefs.preferredInstructors.length > 0 && (
                    <Text style={[styles.selectionNote, { color: colors.primary }]}>
                        ✓ {prefs.preferredInstructors.length} selected
                    </Text>
                )}
            </View>

            {/* ── Day mode ── */}
            <View style={styles.prefSection}>
                <View style={styles.prefLabelRow}>
                    <CalendarDays size={15} color={colors.primary} />
                    <Text style={[styles.prefLabel, { color: colors.text, marginTop: 0 }]}>Campus Days</Text>
                </View>
                <View style={styles.toggleRow}>
                    {(['count', 'specific'] as const).map(mode => {
                        const on = prefs.dayMode === mode;
                        return (
                            <TouchableOpacity
                                key={mode}
                                style={[styles.toggleBtn, { backgroundColor: on ? colors.primary : colors.card, borderColor: on ? colors.primary : colors.border }]}
                                onPress={() => setPrefs(p => ({ ...p, dayMode: mode }))}
                            >
                                <Text style={[styles.toggleBtnText, { color: on ? '#fff' : colors.text }]}>
                                    {mode === 'count' ? '# of Days' : 'Specific Days'}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {prefs.dayMode === 'count' ? (
                    <View style={{ marginTop: 12 }}>
                        <Text style={[styles.prefSubLabel, { color: colors.muted }]}>Preferred number of days on campus</Text>
                        <View style={styles.stepper}>
                            <TouchableOpacity
                                style={[styles.stepperBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                                onPress={() => setPrefs(p => ({ ...p, numPreferredDays: Math.max(1, (p.numPreferredDays ?? 3) - 1) }))}
                            >
                                <Text style={[styles.stepperBtnText, { color: colors.text }]}>−</Text>
                            </TouchableOpacity>
                            <Text style={[styles.stepperValue, { color: colors.text }]}>{prefs.numPreferredDays ?? 3} days</Text>
                            <TouchableOpacity
                                style={[styles.stepperBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                                onPress={() => setPrefs(p => ({ ...p, numPreferredDays: Math.min(7, (p.numPreferredDays ?? 3) + 1) }))}
                            >
                                <Text style={[styles.stepperBtnText, { color: colors.text }]}>+</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={{ marginTop: 12 }}>
                        <Text style={[styles.prefSubLabel, { color: colors.muted }]}>Select preferred days</Text>
                        <View style={[styles.chipRow, { marginTop: 8 }]}>
                            {DAYS.map(d => {
                                const on = prefs.preferredDays.includes(d);
                                return (
                                    <TouchableOpacity
                                        key={d}
                                        style={[styles.chip, { backgroundColor: on ? colors.primary : colors.card, borderColor: on ? colors.primary : colors.border }]}
                                        onPress={() => toggleDay(d)}
                                    >
                                        <Text style={[styles.chipText, { color: on ? '#fff' : colors.text }]}>{d.slice(0, 3)}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                )}
            </View>

            {/* ── Max days on campus (hard limit) ── */}
            <View style={styles.prefSection}>
                <Text style={[styles.prefLabel, { color: colors.text }]}>
                    Max Days on Campus{' '}
                    <Text style={[styles.hardBadge, { color: '#ef4444' }]}>(hard limit)</Text>
                </Text>
                <View style={styles.stepper}>
                    <TouchableOpacity
                        style={[styles.stepperBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                        onPress={() => setPrefs(p => ({ ...p, maxDaysPerWeek: Math.max(1, p.maxDaysPerWeek - 1) }))}
                    >
                        <Text style={[styles.stepperBtnText, { color: colors.text }]}>−</Text>
                    </TouchableOpacity>
                    <Text style={[styles.stepperValue, { color: colors.text }]}>{prefs.maxDaysPerWeek} days</Text>
                    <TouchableOpacity
                        style={[styles.stepperBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                        onPress={() => setPrefs(p => ({ ...p, maxDaysPerWeek: Math.min(7, p.maxDaysPerWeek + 1) }))}
                    >
                        <Text style={[styles.stepperBtnText, { color: colors.text }]}>+</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* ── Max gap ── */}
            <View style={styles.prefSection}>
                <View style={styles.prefLabelRow}>
                    <Clock size={15} color={colors.primary} />
                    <Text style={[styles.prefLabel, { color: colors.text, marginTop: 0 }]}>
                        Max Gap Between Sessions{' '}
                        <Text style={[styles.hardBadge, { color: '#ef4444' }]}>(hard limit)</Text>
                    </Text>
                </View>
                <Text style={[styles.prefSubLabel, { color: colors.muted }]}>
                    {prefs.maxGapHours === 0 ? 'No limit set — any gap allowed' : `Max ${prefs.maxGapHours}h idle gap per day`}
                </Text>
                <View style={styles.stepper}>
                    <TouchableOpacity
                        style={[styles.stepperBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                        onPress={() => setPrefs(p => ({ ...p, maxGapHours: Math.max(0, Math.round((p.maxGapHours - 0.5) * 10) / 10) }))}
                    >
                        <Text style={[styles.stepperBtnText, { color: colors.text }]}>−</Text>
                    </TouchableOpacity>
                    <Text style={[styles.stepperValue, { color: colors.text }]}>
                        {prefs.maxGapHours === 0 ? 'None' : `${prefs.maxGapHours}h`}
                    </Text>
                    <TouchableOpacity
                        style={[styles.stepperBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                        onPress={() => setPrefs(p => ({ ...p, maxGapHours: Math.min(8, Math.round((p.maxGapHours + 0.5) * 10) / 10) }))}
                    >
                        <Text style={[styles.stepperBtnText, { color: colors.text }]}>+</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* ── Time range ── */}
            <View style={styles.prefSection}>
                <View style={styles.prefLabelRow}>
                    <Clock size={15} color={colors.primary} />
                    <Text style={[styles.prefLabel, { color: colors.text, marginTop: 0 }]}>Preferred Time Range</Text>
                </View>
                <View style={styles.timeRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.prefSubLabel, { color: colors.muted }]}>Earliest Start</Text>
                        <TextInput
                            style={[styles.timeInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
                            value={prefs.earliestTime}
                            onChangeText={v => setPrefs(p => ({ ...p, earliestTime: v }))}
                            placeholder="08:30"
                            placeholderTextColor={colors.muted}
                            keyboardType="numbers-and-punctuation"
                        />
                    </View>
                    <Text style={[styles.timeSeparator, { color: colors.muted }]}>→</Text>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.prefSubLabel, { color: colors.muted }]}>Latest End</Text>
                        <TextInput
                            style={[styles.timeInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
                            value={prefs.latestTime}
                            onChangeText={v => setPrefs(p => ({ ...p, latestTime: v }))}
                            placeholder="18:00"
                            placeholderTextColor={colors.muted}
                            keyboardType="numbers-and-punctuation"
                        />
                    </View>
                </View>
            </View>

            <View style={{ height: 80 }} />
        </ScrollView>
    );

    // ── STEP 3 — Results ───────────────────────────────────────────────────
    const renderStep3 = () => (
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={[styles.stepTitle, { color: colors.text }]}>Recommended Blocks</Text>
            <Text style={[styles.stepSub, { color: colors.muted }]}>
                Ranked by how well each block matches your preferences.
            </Text>

            {computing && (
                <Text style={[styles.emptyMsg, { color: colors.muted }]}>Computing recommendations…</Text>
            )}

            {!computing && results.length === 0 && (
                <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.emptyStateTitle, { color: colors.text }]}>No blocks found</Text>
                    <Text style={[styles.emptyStateDesc, { color: colors.muted }]}>
                        Try relaxing your hard constraints (max days or max gap) or change your academic level.
                    </Text>
                </View>
            )}

            {isDirty && !computing && results.length > 0 && (
                <View style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a', borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 16 }}>
                    <Text style={{ color: '#b45309', fontSize: 13, fontWeight: '600', marginBottom: 8 }}>
                        Preferences or courses have changed.
                    </Text>
                    <TouchableOpacity onPress={handleGetRecommendations} style={{ backgroundColor: '#f59e0b', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, alignSelf: 'flex-start' }}>
                        <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Refresh Results</Text>
                    </TouchableOpacity>
                </View>
            )}

            {results.length > 0 && !computing && (
                <View style={{ marginBottom: 16 }}>
                    <Text style={[styles.prefSubLabel, { color: colors.muted }]}>Filter results containing:</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }} contentContainerStyle={{ gap: 8 }}>
                        <TouchableOpacity
                            style={[styles.smallChip, { backgroundColor: resultFilterCourse === null ? colors.primary : colors.card, borderColor: resultFilterCourse === null ? colors.primary : colors.border }]}
                            onPress={() => setResultFilterCourse(null)}
                        >
                            <Text style={[styles.smallChipText, { color: resultFilterCourse === null ? '#fff' : colors.text }]}>All</Text>
                        </TouchableOpacity>
                        {selectedNames.map(name => {
                            const on = resultFilterCourse === name;
                            return (
                                <TouchableOpacity
                                    key={name}
                                    style={[styles.smallChip, { backgroundColor: on ? colors.primary : colors.card, borderColor: on ? colors.primary : colors.border }]}
                                    onPress={() => setResultFilterCourse(name)}
                                >
                                    <Text style={[styles.smallChipText, { color: on ? '#fff' : colors.text }]}>{name}</Text>
                                </TouchableOpacity>
                            )
                        })}
                    </ScrollView>
                </View>
            )}

            {displayedResults.map((rec, idx) => {
                const sc = scoreColor(rec.matchScore);
                return (
                    <View key={rec.block.blockId} style={[styles.recCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        {/* Header */}
                        <View style={styles.recHeader}>
                            <View style={[styles.rankBadge, { backgroundColor: colors.primary + '18' }]}>
                                <Text style={[styles.rankText, { color: colors.primary }]}>#{idx + 1}</Text>
                            </View>
                            <Text style={[styles.recBlockId, { color: colors.text }]}>{rec.block.blockId}</Text>
                            <View style={[styles.scoreBadge, { backgroundColor: sc + '20' }]}>
                                <Star size={12} color={sc} />
                                <Text style={[styles.scoreText, { color: sc }]}>{rec.matchScore}%</Text>
                            </View>
                        </View>

                        {/* Score breakdown */}
                        <View style={styles.breakdownRow}>
                            {[
                                { label: 'Similarity', value: rec.breakdown.similarity },
                                { label: 'Coverage',   value: rec.breakdown.coverage   },
                                { label: 'Compactness',value: rec.breakdown.compactness},
                            ].map(b => (
                                <View key={b.label} style={[styles.breakdownChip, { backgroundColor: colors.background }]}>
                                    <Text style={[styles.breakdownLabel, { color: colors.muted }]}>{b.label}</Text>
                                    <Text style={[styles.breakdownValue, { color: colors.text }]}>{b.value.toFixed(2)}</Text>
                                </View>
                            ))}
                        </View>

                        {/* Reasons */}
                        <View style={styles.reasons}>
                            {rec.reasons.map((r, i) => (
                                <View key={i} style={styles.reasonRow}>
                                    <View style={[styles.reasonDot, { backgroundColor: colors.primary }]} />
                                    <Text style={[styles.reasonText, { color: colors.muted }]}>{r}</Text>
                                </View>
                            ))}
                        </View>

                        {/* Action buttons */}
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            <TouchableOpacity
                                style={[styles.previewBtn, { flex: 1, borderColor: colors.primary }]}
                                onPress={() => setPreviewBlock(rec.block.courses as any)}
                            >
                                <Eye size={14} color={colors.primary} />
                                <Text style={[styles.previewBtnText, { color: colors.primary }]}>Preview</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.previewBtn, { flex: 1, backgroundColor: colors.primary, borderColor: colors.primary }]}
                                onPress={() => handleRegister(rec.block)}
                            >
                                <Check size={14} color="#fff" />
                                <Text style={[styles.previewBtnText, { color: '#fff' }]}>Add to Schedule</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                );
            })}

            {results.length > 0 && (
                <View style={{ marginTop: 10, alignItems: 'center' }}>
                    <Text style={[styles.prefSubLabel, { color: colors.muted }]}>Show more recommendations?</Text>
                    <View style={styles.toggleRow}>
                        {[5, 10, 20].map(n => {
                            const on = topN === n;
                            return (
                                <TouchableOpacity
                                    key={n}
                                    style={[styles.toggleBtn, { paddingVertical: 8, backgroundColor: on ? colors.primary : colors.card, borderColor: on ? colors.primary : colors.border }]}
                                    onPress={() => { setTopN(n); }}
                                >
                                    <Text style={[styles.toggleBtnText, { color: on ? '#fff' : colors.text }]}>Top {n}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            )}

            <View style={{ height: 100 }} />
        </ScrollView>
    );

    // ── Bottom navigation ──────────────────────────────────────────────────
    const canAdvanceStep0 = useMyData !== null;
    const canAdvanceStep1 = true; // courses are optional
    const canAdvanceStep2 = true;

    const renderBottomNav = () => (
        <View style={[styles.bottomNav, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
            {step > 0 && (
                <TouchableOpacity
                    style={[styles.navBtn, styles.navBtnBack, { borderColor: colors.border }]}
                    onPress={() => setStep(s => (s - 1) as 0 | 1 | 2 | 3)}
                >
                    <ChevronLeft size={18} color={colors.text} />
                    <Text style={[styles.navBtnText, { color: colors.text }]}>Back</Text>
                </TouchableOpacity>
            )}

            {step < 3 && (
                <TouchableOpacity
                    style={[styles.navBtn, styles.navBtnNext, {
                        backgroundColor:
                            (step === 0 && !canAdvanceStep0) ? colors.border : colors.primary
                    }]}
                    disabled={step === 0 && !canAdvanceStep0}
                    onPress={() => {
                        // Allow user to go to Step 3 without re-fetching if results exist and are not dirty
                        if (step === 2) {
                            if (results.length > 0 && !isDirty) {
                                setStep(3);
                            } else {
                                handleGetRecommendations();
                            }
                        }
                        else { setStep(s => (s + 1) as 1 | 2 | 3); }
                    }}
                >
                    <Text style={styles.navBtnNextText}>
                        {step === 2 ? (computing ? 'Computing…' : (results.length > 0 && !isDirty ? 'View Results' : 'Get Recommendations')) : 'Next'}
                    </Text>
                    {step < 2 && <ChevronRight size={18} color="#fff" />}
                </TouchableOpacity>
            )}

            {step === 3 && (
                <TouchableOpacity
                    style={[styles.navBtn, styles.navBtnNext, { backgroundColor: colors.primary }]}
                    onPress={handleReset}
                >
                    <Text style={styles.navBtnNextText}>Start Over</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {renderStepHeader()}

            {step === 0 && renderStep0()}
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}

            {renderBottomNav()}

            {/* Schedule preview modal */}
            <Modal visible={!!previewBlock} animationType="slide" onRequestClose={() => setPreviewBlock(null)}>
                <View style={[styles.previewModal, { backgroundColor: colors.background, paddingTop: modalPaddingTop }]}>
                    <View style={[styles.previewModalHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                        <Text style={[styles.previewModalTitle, { color: colors.text }]}>Schedule Preview</Text>
                        <TouchableOpacity
                            onPress={() => setPreviewBlock(null)}
                            style={{ paddingVertical: 8, paddingHorizontal: 12, marginRight: -8 }}
                            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                        >
                            <Text style={[styles.doneBtn, { color: colors.primary }]}>Done</Text>
                        </TouchableOpacity>
                    </View>
                    {previewBlock && (
                        <ScheduleGridView
                            courses={previewBlock}
                            onCoursePress={c => setPreviewCourse(c)}
                        />
                    )}
                </View>
                <CourseDetailModal
                    course={previewCourse}
                    visible={!!previewCourse}
                    onClose={() => setPreviewCourse(null)}
                />
            </Modal>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1 },

    // Step indicator
    stepHeader: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, paddingHorizontal: 24, borderBottomWidth: 1, gap: 0,
    },
    stepDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    stepDotText: { fontSize: 12, fontWeight: '700' },
    stepLine: { flex: 1, height: 2, marginHorizontal: 6 },

    stepContent: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
    stepTitle: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
    stepSub: { fontSize: 13, marginBottom: 20, lineHeight: 18 },

    // Source cards
    sourceCard: {
        flexDirection: 'row', alignItems: 'flex-start', gap: 14,
        borderRadius: 16, padding: 16, marginBottom: 12,
    },
    sourceIconWrap: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    sourceTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
    sourceDesc: { fontSize: 13, lineHeight: 18 },
    sourceCheck: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },

    // Info banner
    infoBanner: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12,
    },
    infoBannerText: { fontSize: 13, fontWeight: '600' },

    // Search
    searchBox: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 14,
    },
    searchInput: { flex: 1, fontSize: 14 },
    clearBtn: { fontSize: 14, paddingHorizontal: 4 },
    emptyMsg: { textAlign: 'center', marginTop: 24, fontSize: 14 },

    // Course item
    courseItem: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        borderWidth: 1.5, borderRadius: 12, padding: 14, marginBottom: 8,
    },
    checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    courseItemName: { flex: 1, fontSize: 14, fontWeight: '600' },

    // Preferences
    prefSection: { marginBottom: 20 },
    prefLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
    prefLabel: { fontSize: 14, fontWeight: '700', marginTop: 16, marginBottom: 10 },
    prefSubLabel: { fontSize: 12, marginBottom: 6 },
    hardBadge: { fontSize: 11, fontWeight: '600' },
    selectionNote: { fontSize: 12, fontWeight: '600', marginTop: 6 },

    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },
    chipText: { fontSize: 13, fontWeight: '600' },
    chipSub: { fontSize: 10, marginTop: 2 },
    smallChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
    smallChipText: { fontSize: 12, fontWeight: '500' },

    toggleRow: { flexDirection: 'row', gap: 10 },
    toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
    toggleBtnText: { fontSize: 13, fontWeight: '700' },

    stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    stepperBtn: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    stepperBtnText: { fontSize: 20, fontWeight: '300', lineHeight: 22 },
    stepperValue: { fontSize: 16, fontWeight: '700', minWidth: 80, textAlign: 'center' },

    timeRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 8 },
    timeInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, fontWeight: '600', textAlign: 'center', marginTop: 4 },
    timeSeparator: { fontSize: 18, marginBottom: 10 },

    // Results
    emptyState: { borderWidth: 1, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 8 },
    emptyStateTitle: { fontSize: 16, fontWeight: '700', marginBottom: 6 },
    emptyStateDesc: { fontSize: 13, lineHeight: 20, textAlign: 'center' },

    recCard: {
        borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 14,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07, shadowRadius: 6, elevation: 3,
    },
    recHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
    rankBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    rankText: { fontSize: 12, fontWeight: '800' },
    recBlockId: { flex: 1, fontSize: 16, fontWeight: '800' },
    scoreBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    scoreText: { fontSize: 13, fontWeight: '800' },

    breakdownRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
    breakdownChip: { flex: 1, alignItems: 'center', borderRadius: 8, paddingVertical: 6 },
    breakdownLabel: { fontSize: 10, fontWeight: '600', marginBottom: 2 },
    breakdownValue: { fontSize: 13, fontWeight: '700' },

    reasons: { marginBottom: 12, gap: 6 },
    reasonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    reasonDot: { width: 6, height: 6, borderRadius: 3, marginTop: 5 },
    reasonText: { flex: 1, fontSize: 13, lineHeight: 18 },

    previewBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 6, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5,
    },
    previewBtnText: { fontSize: 14, fontWeight: '700' },

    // Bottom nav
    bottomNav: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, gap: 10 },
    navBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14, borderRadius: 14 },
    navBtnBack: { borderWidth: 1 },
    navBtnNext: {},
    navBtnText: { fontSize: 15, fontWeight: '600' },
    navBtnNextText: { fontSize: 15, fontWeight: '700', color: '#fff' },

    // Preview modal
    previewModal: { flex: 1 },
    previewModalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
    previewModalTitle: { fontSize: 18, fontWeight: '800' },
    doneBtn: { fontSize: 15, fontWeight: '600' },
});
