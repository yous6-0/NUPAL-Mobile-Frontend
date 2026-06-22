// ── Admin API Service (Mobile) ─────────────────────────────────────────────
// All calls go to NUPAL-Core-Services /api/admin/…
// Mirrors the web platform's services/adminApi.ts

import { apiClient } from './baseClient';
import type {
  AdminSystemStats,
  AdminStudentSummary,
  AdminStudentDetail,
  AdminRlJob,
  AdminRlRecommendation,
  AdminCourseMapping,
  CourseMappingPayload,
} from './types/admin.types';

export const adminApi = {
  // ── System Stats ──────────────────────────────────────────────────────────

  getStats: (): Promise<AdminSystemStats> =>
    apiClient.get<AdminSystemStats>('/api/admin/stats'),

  updateActiveSemester: (semester: string): Promise<{ message: string }> =>
    apiClient.put<{ message: string }>('/api/admin/settings/active-semester', semester),

  // ── Students ──────────────────────────────────────────────────────────────

  getStudents: (search?: string, minGpa?: number, maxGpa?: number): Promise<AdminStudentSummary[]> => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (minGpa !== undefined) params.set('minGpa', String(minGpa));
    if (maxGpa !== undefined) params.set('maxGpa', String(maxGpa));
    const q = params.toString();
    return apiClient.get<AdminStudentSummary[]>(`/api/admin/students${q ? `?${q}` : ''}`);
  },

  getStudent: (id: string): Promise<AdminStudentDetail> =>
    apiClient.get<AdminStudentDetail>(`/api/admin/students/${id}`),

  // ── RL Engine ─────────────────────────────────────────────────────────────

  getRlJobs: (): Promise<AdminRlJob[]> =>
    apiClient.get<AdminRlJob[]>('/api/admin/rl/jobs'),

  getStudentRecommendation: (studentId: string): Promise<AdminRlRecommendation> =>
    apiClient.get<AdminRlRecommendation>(`/api/admin/rl/recommendations/${studentId}`),

  triggerRl: (studentId: string, isSimulation = false): Promise<{ jobId: string; message: string }> =>
    apiClient.post<{ jobId: string; message: string }>(
      `/api/admin/rl/trigger/${studentId}?isSimulation=${isSimulation}`,
      undefined
    ),

  syncAll: (isSimulation = false): Promise<{ totalStudents: number; triggeredJobs: number }> =>
    apiClient.post<{ totalStudents: number; triggeredJobs: number }>(
      `/api/admin/rl/sync-all?isSimulation=${isSimulation}`,
      undefined
    ),

  deleteRlJob: (jobId: string): Promise<{ message: string }> =>
    apiClient.delete<{ message: string }>(`/api/admin/rl/jobs/${jobId}`),

  // ── Course Mappings ───────────────────────────────────────────────────────

  getMappings: (): Promise<AdminCourseMapping[]> =>
    apiClient.get<AdminCourseMapping[]>('/api/admin/course-mappings'),

  createMapping: (data: CourseMappingPayload): Promise<{ message: string }> =>
    apiClient.post<{ message: string }>('/api/admin/course-mappings', data),

  updateMapping: (id: string, data: CourseMappingPayload): Promise<{ message: string }> =>
    apiClient.put<{ message: string }>(`/api/admin/course-mappings/${id}`, data),

  deleteAllMappings: (): Promise<{ message: string }> =>
    apiClient.delete<{ message: string }>('/api/admin/course-mappings'),

  // ── Scheduling Blocks ─────────────────────────────────────────────────────

  getBlocks: (level?: string, semester?: string): Promise<unknown[]> => {
    const params = new URLSearchParams();
    if (level) params.set('level', level);
    if (semester && semester !== 'ALL') params.set('semester', semester);
    const q = params.toString();
    return apiClient.get<unknown[]>(`/api/admin/blocks${q ? `?${q}` : ''}`);
  },

  createBlock: (data: unknown): Promise<{ message: string }> =>
    apiClient.post<{ message: string }>('/api/admin/blocks', data),

  updateBlock: (blockId: string, semester: string, data: unknown): Promise<{ message: string }> => {
    const query = semester && semester !== 'ALL' ? `?semester=${encodeURIComponent(semester)}` : '';
    return apiClient.put<{ message: string }>(
      `/api/admin/blocks/${encodeURIComponent(blockId)}${query}`,
      data
    );
  },

    deleteBlock: (blockId: string, semester?: string): Promise<{ message: string }> => {
    const query = semester && semester !== 'ALL' ? `?semester=${encodeURIComponent(semester)}` : '';
    return apiClient.delete<{ message: string }>(
      `/api/admin/blocks/${encodeURIComponent(blockId)}${query}`
    );
  },

  // ── Registrations ─────────────────────────────────────────────────────────

  getRegistrations: (): Promise<any[]> =>
    apiClient.get<any[]>('/api/admin/registrations'),

  approveRegistration: (id: string, payload: { status: 'Approved' | 'Rejected', adminNote?: string }): Promise<{ message: string }> =>
    apiClient.post<{ message: string }>(`/api/admin/registrations/${id}/approve`, payload),

  // ── Contact Messages ──────────────────────────────────────────────────────

  getContactMessages: (): Promise<any[]> =>
    apiClient.get<any[]>('/api/contact'),
};
