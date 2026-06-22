// ─── useMySchedule ──────────────────────────────────────────────────────────
// Fetches the student's active and latest registration from the backend.
// Used by MyScheduleScreen and ProfileScreen so both share one fetch.

import { useState, useEffect, useCallback } from 'react';
import { schedulingApi } from '../services/api/schedulingApi';
import { useAuth } from '../auth/AuthContext';

export interface MyScheduleState {
    loading: boolean;
    error: string | null;
    activeRegistration: any | null;
    latestRegistration: any | null;
    refetch: () => void;
}

export function useMySchedule(): MyScheduleState {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeRegistration, setActiveRegistration] = useState<any | null>(null);
    const [latestRegistration, setLatestRegistration] = useState<any | null>(null);
    const [tick, setTick] = useState(0);

    const refetch = useCallback(() => setTick(t => t + 1), []);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(null);

        schedulingApi.getMySchedule()
            .then(({ activeRegistration: active, latestRegistration: latest }) => {
                if (cancelled) return;
                setActiveRegistration(active);
                setLatestRegistration(latest);
            })
            .catch((e: any) => {
                if (cancelled) return;
                setError(e?.message || 'Failed to load schedule');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [user, tick]);

    return { loading, error, activeRegistration, latestRegistration, refetch };
}
