// Student types matching backend DTOs

export interface AccountDto {
  Id: string;
  Email: string;
  Name: string;
}

export interface CourseDto {
  CourseId: string;
  CourseName: string;
  Credit: number;
  Grade: string;
  Gpa?: number;
}

export interface SemesterDto {
  Term: string;
  Optional: boolean;
  Courses: CourseDto[];
  SemesterCredits: number;
  SemesterGpa: number;
  CumulativeGpa: number;
}

export interface EducationDto {
  TotalCredits: number;
  NumSemesters: number;
  Semesters: SemesterDto[];
}

export interface StudentDto {
  Id: string;
  Account: AccountDto;
  Education: EducationDto;
}

export interface LoginDto {
  Email: string;
  Password: string;
}

export interface AuthResponseDto {
  ok: boolean;
  token: string;
  student: StudentDto;
}

export interface ImportStudentDto {
  Account: {
    Id: string;
    Email: string;
    Name: string;
    Password: string;
  };
  Education: {
    TotalCredits: number;
    NumSemesters: number;
    Semesters: Record<string, {
      Optional: boolean;
      Courses: Array<{
        CourseId: string;
        CourseName: string;
        Credit: number;
        Grade: string;
        Gpa?: number;
      }>;
      SemesterCredits: number;
      SemesterGpa: number;
      CumulativeGpa: number;
    }>;
  };
}

