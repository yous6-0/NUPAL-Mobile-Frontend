import { apiClient } from './baseClient';
import { JobDto } from './types/job.types';

export interface GetJobsParams {
  what?: string; // Job title/keywords
  where?: string; // Location
  jobType?: string;
  workType?: string;
}

export const jobsApi = {
  /**
   * Search for jobs
   * No authentication required
   */
  async getJobs(params?: GetJobsParams): Promise<JobDto[]> {
    const queryParams = new URLSearchParams();

    if (params?.what) {
      queryParams.append('what', params.what);
    }

    if (params?.where) {
      queryParams.append('where', params.where);
    }

    if (params?.jobType) {
      queryParams.append('jobType', params.jobType);
    }

    if (params?.workType) {
      queryParams.append('workType', params.workType);
    }

    const queryString = queryParams.toString();
    const endpoint = `/api/jobs${queryString ? `?${queryString}` : ''}`;

    const responseData = await apiClient.get<any[]>(endpoint, true);
    return responseData.map(job => ({
      ...job,
      Id: job.Id || job.id,
      Title: job.Title || job.title,
      CompanyName: job.CompanyName || job.companyName,
      Location: job.Location || job.location,
      Description: job.Description || job.description,
      SalaryMin: job.SalaryMin ?? job.salaryMin,
      SalaryMax: job.SalaryMax ?? job.salaryMax,
      RedirectUrl: job.RedirectUrl || job.redirectUrl,
      ContractTime: job.ContractTime || job.contractTime,
      WorkType: job.WorkType || job.workType,
    }));
  },

  async getFilters(): Promise<JobFilters> {
    return {
      locations: ['Cairo', 'Giza', 'Alexandria'],
      jobTypes: ['Full Time', 'Part Time', 'Internship'],
      workTypes: ['On-site', 'Remote', 'Hybrid']
    };
  }
};

export interface JobFilters {
  locations: string[];
  jobTypes: string[];
  workTypes: string[];
}

