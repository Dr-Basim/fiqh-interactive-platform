-- مخطط قاعدة البيانات والتزامن اللحظي لمنصة دروس الفقه التفاعلية (Supabase PostgreSQL)
-- الصق هذا الملف في Supabase -> SQL Editor -> Run

create extension if not exists pgcrypto;

-- ١. جدول الشعب الدراسية
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  course_code text not null,
  section_code text not null,
  term text not null,
  instructor_id uuid references auth.users(id),
  created_at timestamptz default now(),
  unique(course_code, section_code, term)
);

-- ٢. جدول طلاب الشعبة (يُستورد من ملف CSV البلاك بورد مرة واحدة بداية الفصل)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  student_id text not null,       -- الرقم الجامعي
  bb_username text not null,      -- اسم المستخدم في البلاك بورد لمطابقة رفع الدرجات
  full_name text not null,
  unique(section_id, student_id)
);

-- ٣. جدول الجلسات الصفية الحية
create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  session_code text not null unique,
  section_id uuid references public.sections(id) on delete set null,
  lesson_id text not null,
  current_station int not null default 0,
  is_locked boolean not null default false,
  reveal_answer boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- ٤. جدول استجابات الطلاب اللحظية (مرن لكل أنواع المكونات التفاعلية)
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

-- تفعيل البث اللحظي (Realtime) لجدولَي الجلسات والاستجابات
alter publication supabase_realtime add table public.live_sessions;
alter publication supabase_realtime add table public.responses;

-- تفعيل الحماية على مستوى الصفوف (Row Level Security)
alter table public.sections enable row level security;
alter table public.students enable row level security;
alter table public.live_sessions enable row level security;
alter table public.responses enable row level security;

-- سياسات القراءة والكتابة الآمنة:
-- الأستاذ المسجل يملك كامل الصلاحية على شعبه وجلساته
create policy "instructor_manage_sections" on public.sections
  for all using (auth.uid() = instructor_id);

create policy "instructor_manage_students" on public.students
  for all using (
    exists (select 1 from public.sections s where s.id = students.section_id and s.instructor_id = auth.uid())
  );

-- الجلسة الحية: قراءة الحالة للطلاب في الجلسات النشطة، والإدارة للأستاذ
create policy "public_read_active_sessions" on public.live_sessions
  for select using (is_active = true);

create policy "instructor_manage_sessions" on public.live_sessions
  for all using (auth.role() = 'authenticated');

-- الاستجابات: يسمح للطالب بإرسال/تحديث استجابته فقط ما دامت الجلسة مفتوحة وغير مقفلة
create policy "student_upsert_response_when_unlocked" on public.responses
  for insert with check (
    exists (
      select 1 from public.live_sessions ls
      where ls.session_code = responses.session_code
        and ls.is_active = true
        and ls.is_locked = false
    )
  );

create policy "student_update_response_when_unlocked" on public.responses
  for update using (
    exists (
      select 1 from public.live_sessions ls
      where ls.session_code = responses.session_code
        and ls.is_active = true
        and ls.is_locked = false
    )
  );

create policy "instructor_read_responses" on public.responses
  for select using (auth.role() = 'authenticated');
