alter table public.applicants
add column if not exists last_email_sent_type text,
add column if not exists last_email_sent_at timestamptz;

