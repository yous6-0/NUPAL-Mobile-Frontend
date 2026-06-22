// ─── Schedule Preferences Persistence ───────────────────────────────────────
// AsyncStorage wrapper that mirrors the web's localStorage keys so behaviour
// is identical on mobile:
//   nupal_schedule_view_mode   ← list | grid preference
//   nupal_scheduling_draft     ← wizard state (courses, prefs, useMyData)
//   nupal_reg_seen_<id>_<status> ← one-time notification banner tracking

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_VIEW_MODE = 'nupal_schedule_view_mode';
const KEY_DRAFT = 'nupal_scheduling_draft';

// ── View Mode ─────────────────────────────────────────────────────────────────

export async function saveViewMode(mode: 'list' | 'grid'): Promise<void> {
    try {
        await AsyncStorage.setItem(KEY_VIEW_MODE, mode);
    } catch { /* silent */ }
}

export async function loadViewMode(): Promise<'list' | 'grid' | null> {
    try {
        const val = await AsyncStorage.getItem(KEY_VIEW_MODE);
        if (val === 'list' || val === 'grid') return val;
    } catch { /* silent */ }
    return null;
}

// ── Wizard Draft ──────────────────────────────────────────────────────────────

export interface SchedulingDraft {
    manualSelectedNames?: string[];
    advisorSelectedNames?: string[];
    prefs?: Record<string, any>;
    useMyData?: boolean | null;
    updatedAt?: string;
}

export async function saveDraft(draft: SchedulingDraft): Promise<void> {
    try {
        await AsyncStorage.setItem(KEY_DRAFT, JSON.stringify({
            ...draft,
            updatedAt: new Date().toISOString(),
        }));
    } catch { /* silent */ }
}

export async function loadDraft(): Promise<SchedulingDraft | null> {
    try {
        const raw = await AsyncStorage.getItem(KEY_DRAFT);
        if (raw) return JSON.parse(raw) as SchedulingDraft;
    } catch { /* silent */ }
    return null;
}

export async function clearDraft(): Promise<void> {
    try {
        await AsyncStorage.removeItem(KEY_DRAFT);
    } catch { /* silent */ }
}

// ── Registration Seen Tracking (one-time banners) ─────────────────────────────
// Mirrors web: localStorage key `nupal_reg_seen_<id>_<status>`

export async function markRegSeen(regId: string, status: string): Promise<void> {
    try {
        await AsyncStorage.setItem(`nupal_reg_seen_${regId}_${status}`, 'true');
    } catch { /* silent */ }
}

export async function hasSeenReg(regId: string, status: string): Promise<boolean> {
    try {
        const val = await AsyncStorage.getItem(`nupal_reg_seen_${regId}_${status}`);
        return val === 'true';
    } catch { /* silent */ }
    return false;
}
