export type ApplicationFormValues = {
  name: string;
  phone: string;
  email: string;
  role: string;
  experience_years: string;
  most_recent_employer: string;
  work_history: string;
  resume: File | null;
  can_work_40_60: string;
  start_date: string;
  nights_weekends: string;
  interview_time_1: string;
  interview_time_2: string;
  interview_time_3: string;
  screening_answers: Record<string, string>;
  culture_answers: Record<string, string>;
};

export type FormErrors = Record<string, string>;

