import { apiClient } from './baseClient';
import {
  StudentDto,
  LoginDto,
  AuthResponseDto,
  ImportStudentDto,
} from './types/student.types';

export const studentApi = {
  /**
   * Login with email and password
   * Returns JWT token and student data
   */
  async login(email: string, password: string): Promise<AuthResponseDto> {
    const loginDto: LoginDto = {
      Email: email.trim().toLowerCase(),
      Password: password,
    };

    return apiClient.post<AuthResponseDto>('/api/students/login', loginDto, false);
  },

  /**
   * Get student by ID
   * Requires authentication
   */
  async getStudentById(id: string): Promise<StudentDto> {
    return apiClient.get<StudentDto>(`/api/students/${id}`, true);
  },

  /**
   * Get student by email
   * Requires authentication
   */
  async getStudentByEmail(email: string): Promise<StudentDto> {
    return apiClient.get<StudentDto>(`/api/students/by-email/${encodeURIComponent(email)}`, true);
  },

  /**
   * Import/update student data
   * No authentication required (for registration)
   */
  async importStudent(data: ImportStudentDto): Promise<{ ok: boolean }> {
    return apiClient.post<{ ok: boolean }>('/api/students/import', data, false);
  },
};

