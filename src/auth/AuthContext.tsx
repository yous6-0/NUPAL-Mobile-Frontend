import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { studentApi } from '../services/api/studentApi';
import { StudentDto } from '../services/api/types/student.types';
import { STORAGE_KEYS } from '../config/env';
import { getUserRoleFromToken } from '../utils/jwtUtils';

type User = {
  email: string;
  id: string;
  name: string;
  role: 'student' | 'admin';
  studentData?: StudentDto;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  hasSeenWelcome: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshStudentData: () => Promise<void>;
  completeWelcome: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const WELCOME_KEY = 'welcome:completed';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);

  useEffect(() => {
    const restore = async () => {
      try {
        // Restore token and user data
        const storedToken = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_USER);

        if (storedToken && storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        }

        const welcomeCompleted = await AsyncStorage.getItem(WELCOME_KEY);
        setHasSeenWelcome(welcomeCompleted === 'true');
      } catch (err) {
        console.warn('Failed to restore auth state', err);
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // Try backend API first
      const response = await studentApi.login(email, password);

      if (!response.ok || !response.token || !response.student) {
        throw new Error('Invalid email or password');
      }

      // Store token
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.token);

      // Extract role from JWT
      const role = getUserRoleFromToken(response.token);

      // Normalize student data from camelCase (backend) to PascalCase (frontend)
      const st = response.student as any;
      const normalizedStudentData = {
        ...st,
        Id: st.Id || st.id,
        Account: st.Account || st.account,
        Education: {
          ...(st.Education || st.education || {}),
          TotalCredits: st.Education?.TotalCredits ?? st.education?.totalCredits ?? 0,
          NumSemesters: st.Education?.NumSemesters ?? st.education?.numSemesters ?? 0,
          Semesters: (st.Education?.Semesters || st.education?.semesters || []).map((sem: any) => ({
            ...sem,
            Term: sem.Term || sem.term,
            Optional: sem.Optional ?? sem.optional,
            SemesterCredits: sem.SemesterCredits ?? sem.semesterCredits,
            SemesterGpa: sem.SemesterGpa ?? sem.semesterGpa,
            CumulativeGpa: sem.CumulativeGpa ?? sem.cumulativeGpa,
            Courses: (sem.Courses || sem.courses || []).map((c: any) => ({
              ...c,
              CourseId: c.CourseId || c.courseId,
              CourseName: c.CourseName || c.courseName,
              Credit: c.Credit ?? c.credit,
              Grade: c.Grade || c.grade,
              Gpa: c.Gpa ?? c.gpa,
            }))
          }))
        }
      };

      const nextUser: User = {
        email: normalizedStudentData.Account?.Email || normalizedStudentData.Account?.email || '',
        id: normalizedStudentData.Id || '',
        name: normalizedStudentData.Account?.Name || normalizedStudentData.Account?.name || '',
        role,
        studentData: normalizedStudentData,
      };

      // Store user data
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(nextUser));
      setUser(nextUser);
    } catch (error: any) {
      const msg = error.message || '';
      // If it's a genuine auth error from the backend, rethrow
      if (msg.includes('incorrect_email_or_password')) {
        throw new Error('Invalid email or password');
      } else if (msg.includes('invalid_email')) {
        throw new Error('Invalid email format');
      } else if (msg.includes('invalid_password_format')) {
        throw new Error('Password must be at least 6 characters');
      } else if (msg.includes('missing_fields')) {
        throw new Error('Please fill in all fields');
      }

      // Just throw the actual error to the UI so we can see what's failing.
      console.warn('[AuthContext] Login failed. Error:', error);
      throw new Error(msg || 'Network request failed. Please check your connection.');
    }
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  };

  const refreshStudentData = async () => {
    if (!user?.id) return;

    try {
      const studentDataResponse = await studentApi.getStudentById(user.id);
      const st = studentDataResponse as any;
      const normalizedStudentData = {
        ...st,
        Id: st.Id || st.id,
        Account: st.Account || st.account,
        Education: {
          ...(st.Education || st.education || {}),
          TotalCredits: st.Education?.TotalCredits ?? st.education?.totalCredits ?? 0,
          NumSemesters: st.Education?.NumSemesters ?? st.education?.numSemesters ?? 0,
          Semesters: (st.Education?.Semesters || st.education?.semesters || []).map((sem: any) => ({
            ...sem,
            Term: sem.Term || sem.term,
            Optional: sem.Optional ?? sem.optional,
            SemesterCredits: sem.SemesterCredits ?? sem.semesterCredits,
            SemesterGpa: sem.SemesterGpa ?? sem.semesterGpa,
            CumulativeGpa: sem.CumulativeGpa ?? sem.cumulativeGpa,
            Courses: (sem.Courses || sem.courses || []).map((c: any) => ({
              ...c,
              CourseId: c.CourseId || c.courseId,
              CourseName: c.CourseName || c.courseName,
              Credit: c.Credit ?? c.credit,
              Grade: c.Grade || c.grade,
              Gpa: c.Gpa ?? c.gpa,
            }))
          }))
        }
      };

      const updatedUser: User = {
        ...user,
        studentData: normalizedStudentData,
      };
      setUser(updatedUser);
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Failed to refresh student data:', error);
    }
  };

  const completeWelcome = async () => {
    console.log('[AuthContext] Completing welcome flow...');
    try {
      await AsyncStorage.setItem(WELCOME_KEY, 'true');
      setHasSeenWelcome(true);
      console.log('[AuthContext] Welcome flow state saved.');
    } catch (error) {
      console.error('Failed to save welcome state:', error);
    }
  };

  const isAdmin = user?.role === 'admin';

  const value = useMemo(
    () => ({
      user,
      loading,
      hasSeenWelcome,
      isAdmin,
      login,
      logout,
      refreshStudentData,
      completeWelcome,
    }),
    [user, loading, hasSeenWelcome, isAdmin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
