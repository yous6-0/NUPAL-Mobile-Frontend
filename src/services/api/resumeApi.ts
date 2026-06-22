/**
 * Resume & Job Fit API service.
 *
 * Uses the EXACT SAME endpoints as the web frontend:
 *   POST   /api/ai-proxy/v1/resume/parse          (multipart — file upload)
 *   GET    /api/ai-proxy/v1/resume/history
 *   GET    /api/ai-proxy/v1/resume/{id}
 *   DELETE /api/ai-proxy/v1/resume/{id}
 *   POST   /api/ai-proxy/v1/resume/job-fit/analyze (JSON)
 *   GET    /api/ai-proxy/v1/resume/job-fit/history
 *   GET    /api/ai-proxy/v1/resume/job-fit/{id}
 *   DELETE /api/ai-proxy/v1/resume/job-fit/{id}
 *
 * The .NET backend's AiProxyController forwards these to the Python Career Services.
 */

import { apiClient } from './baseClient';
import type {
  ParsedResume,
  ResumeHistoryItem,
  JobFitHistoryItem,
  JobFitAnalysisData,
} from './types/resume.types';

const RESUME_BASE = '/api/ai-proxy/v1/resume';

// ─── Resume Parsing ────────────────────────────────────────────────────────

/**
 * Upload and parse a PDF resume.
 * @param fileUri  Local file URI from document picker
 * @param fileName Original file name
 * @param mimeType MIME type (should be application/pdf)
 */
export async function parseResume(
  fileUri: string,
  fileName: string,
  mimeType: string = 'application/pdf',
): Promise<{ id: string; data: ParsedResume }> {
  const formData = new FormData();
  formData.append('file', {
    uri: fileUri,
    name: fileName,
    type: mimeType,
  } as any);

  return apiClient.postFormData<{ id: string; data: ParsedResume }>(
    `${RESUME_BASE}/parse`,
    formData,
    90000, // 90s timeout — AI parsing can be slow
  );
}

/**
 * Get list of previously parsed resumes for the current user.
 */
export async function getResumeHistory(): Promise<ResumeHistoryItem[]> {
  return apiClient.get<ResumeHistoryItem[]>(`${RESUME_BASE}/history`);
}

/**
 * Get a specific parsed resume by ID.
 */
export async function getResumeById(id: string): Promise<ParsedResume> {
  return apiClient.get<ParsedResume>(`${RESUME_BASE}/${id}`);
}

/**
 * Delete a resume analysis.
 */
export async function deleteResume(id: string): Promise<void> {
  return apiClient.delete<void>(`${RESUME_BASE}/${id}`);
}

// ─── Job Fit Analysis ──────────────────────────────────────────────────────

/**
 * Analyze resume fit against a job posting.
 * Provide either jobUrl OR jobDescription (not both).
 */
export async function analyzeJobFit(params: {
  jobUrl?: string;
  jobDescription?: string;
  resumeId?: string;
}): Promise<{
  id: string;
  analysis: JobFitAnalysisData;
  jobDescriptionText?: string | null;
}> {
  return apiClient.post(`${RESUME_BASE}/job-fit/analyze`, params);
}

/**
 * Get list of previous job fit analyses.
 */
export async function getJobFitHistory(): Promise<JobFitHistoryItem[]> {
  return apiClient.get<JobFitHistoryItem[]>(`${RESUME_BASE}/job-fit/history`);
}

/**
 * Get a specific job fit result by ID.
 */
export async function getJobFitById(id: string): Promise<{
  id: string;
  analysis: JobFitAnalysisData;
  jobUrl: string;
  analyzedAt: string;
  jobDescriptionText?: string | null;
}> {
  return apiClient.get(`${RESUME_BASE}/job-fit/${id}`);
}

/**
 * Delete a job fit result.
 */
export async function deleteJobFit(id: string): Promise<void> {
  return apiClient.delete<void>(`${RESUME_BASE}/job-fit/${id}`);
}
