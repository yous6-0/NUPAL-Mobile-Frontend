// Job types matching backend DTOs

export interface JobDto {
  Id: string;
  Title: string;
  CompanyName: string;
  Location: string;
  Description: string;
  SalaryMin?: number;
  SalaryMax?: number;
  RedirectUrl: string;
  Created: string;
  Category: string;
  ContractTime: string; // e.g., "full_time", "part_time", "internship"
  WorkType: string; // e.g., "remote", "hybrid", "on-site"
}

