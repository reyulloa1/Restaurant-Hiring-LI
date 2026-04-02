create extension if not exists pgcrypto;

create table if not exists public.applicants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  role text not null,
  experience_years numeric(5,2) not null default 0,
  work_history text not null default '',
  resume_url text,
  can_work_40_60 boolean not null,
  start_date text not null,
  nights_weekends boolean not null,
  interview_time_1 text not null,
  interview_time_2 text not null,
  interview_time_3 text not null,
  screening_answers jsonb not null default '{}'::jsonb,
  culture_answers jsonb not null default '{}'::jsonb,
  score integer not null default 0,
  status text not null default 'new',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists applicants_role_idx on public.applicants (role);
create index if not exists applicants_status_idx on public.applicants (status);
create index if not exists applicants_experience_idx on public.applicants (experience_years);
create index if not exists applicants_created_at_idx on public.applicants (created_at desc);

