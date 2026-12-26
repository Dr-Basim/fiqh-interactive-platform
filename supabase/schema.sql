-- مخطط قاعدة البيانات والتزامن اللحظي لمنصة دروس الفقه التفاعلية (Supabase PostgreSQL — v20.1)
-- يدعم: تعدد الأساتذة بعزل RLS صارم، فصل الشعب الدائمة عن جلسات الدروس للسجل الفصلي، وريموت الأستاذ الآمن

create extension if not exists pgcrypto;

-- ١. جدول الشعب الدراسية الدائمة طوال الفصل (بكشف الطلاب الخاص بكل أستاذ)
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  course_code text not null default 'ISLM 124',
  section_code text not null,
  term text not null default '1448-1',
  title text not null default '',
  roster jsonb not null default '[]'::jsonb,
  allow_open_join boolean not null default true,
  instructor_id uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  created_at timestamptz default now()
);

-- ٢. جدول طلاب الشعبة
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  student_id text not null,
  bb_username text not null,
  full_name text not null,
  unique(section_id, student_id)
);

-- ٣. جدول الجلسات الصفية الحية (جلسة مستقلة لكل درس تحت الشعبة)
create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  session_code text not null unique,
  section_id uuid references public.sections(id) on delete set null,
  instructor_id uuid references auth.users(id),
  course_code text not null default 'ISLM 124',
  lesson_id text not null default 'lesson-01',
  session_title text not null default '',
  current_station int not null default 0,
  is_locked boolean not null default false,
  reveal_answer boolean not null default false,
  allow_open_join boolean not null default true,
  roster jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  ended_at timestamptz,
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

create index if not exists live_sessions_instructor_idx on public.live_sessions (instructor_id, updated_at desc);
create index if not exists live_sessions_section_idx on public.live_sessions (section_id, created_at desc);

-- ٤. جدول استجابات الطلاب اللحظية
create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  session_code text not null references public.live_sessions(session_code) on delete cascade,
  student_id text not null,
  student_name text not null,
  activity_id text not null,
  payload jsonb not null,
  is_correct boolean,
  updated_at timestamptz default now(),
  unique(session_code, student_id, activity_id)
);

-- ٥. جدول رموز ريموت الأستاذ الخاصة بكل جلسة (محجوب تماماً عن anon)
create table if not exists public.session_remotes (
  session_code text primary key references public.live_sessions(session_code) on delete cascade,
  instructor_id uuid not null references auth.users(id) on delete cascade,
  remote_token text not null default encode(gen_random_bytes(10), 'hex'),
  created_at timestamptz not null default now()
);

-- تفعيل البث اللحظي (Realtime)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'live_sessions'
  ) then
    alter publication supabase_realtime add table public.live_sessions;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'responses'
  ) then
    alter publication supabase_realtime add table public.responses;
  end if;
end $$;

-- تفعيل الحماية على مستوى الصفوف (Row Level Security)
alter table public.sections enable row level security;
alter table public.students enable row level security;
alter table public.live_sessions enable row level security;
alter table public.responses enable row level security;
alter table public.session_remotes enable row level security;

-- سياسات العزل الصارم متعدد الأساتذة (instructor_id = auth.uid())
create policy "instructor_manage_sections" on public.sections
  for all using (auth.uid() = instructor_id) with check (auth.uid() = instructor_id);

create policy "instructor_manage_students" on public.students
  for all using (
    exists (select 1 from public.sections s where s.id = students.section_id and s.instructor_id = auth.uid())
  ) with check (
    exists (select 1 from public.sections s where s.id = students.section_id and s.instructor_id = auth.uid())
  );

create policy "instructor_manage_sessions" on public.live_sessions
  for all using (auth.uid() = instructor_id) with check (auth.uid() = instructor_id);

create policy "public_read_active_sessions" on public.live_sessions
  for select using (is_active = true);

create policy "instructor_manage_responses" on public.responses
  for all using (
    exists (select 1 from public.live_sessions ls where ls.session_code = responses.session_code and ls.instructor_id = auth.uid())
  ) with check (
    exists (select 1 from public.live_sessions ls where ls.session_code = responses.session_code and ls.instructor_id = auth.uid())
  );

create policy "instructor_manage_own_remotes" on public.session_remotes
  for all using (auth.uid() = instructor_id) with check (auth.uid() = instructor_id);

-- الدوال الآمنة (SECURITY DEFINER): join_live_session، submit_student_response،
-- start_section_lesson_session، ensure_session_remote، remote_get_state، remote_update_session
-- مطبّقة وموثّقة في الترقية v20_multi_instructor_semester_remote_safe
