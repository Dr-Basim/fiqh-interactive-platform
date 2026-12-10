-- مخطط قاعدة البيانات والتزامن اللحظي لمنصة دروس الفقه التفاعلية (Supabase PostgreSQL)
-- الصق هذا الملف كاملًا في Supabase -> SQL Editor -> Run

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

-- ٢. جدول طلاب الشعبة (للتوسع متعدد الجلسات)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  student_id text not null,
  bb_username text not null,
  full_name text not null,
  unique(section_id, student_id)
);

-- ٣. جدول الجلسات الصفية الحية
create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  session_code text not null unique,
  section_id uuid references public.sections(id) on delete set null,
  instructor_id uuid references auth.users(id),
  lesson_id text not null default 'lesson-01',
  current_station int not null default 0,
  is_locked boolean not null default false,
  reveal_answer boolean not null default false,
  allow_open_join boolean not null default true,
  roster jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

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

-- تفعيل البث اللحظي (Realtime) لجدولَي الجلسات والاستجابات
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

-- حذف السياسات القديمة إن وُجدت لضمان إمكانية إعادة تشغيل الملف بأمان
drop policy if exists "instructor_manage_sections" on public.sections;
drop policy if exists "instructor_manage_students" on public.students;
drop policy if exists "public_read_active_sessions" on public.live_sessions;
drop policy if exists "instructor_manage_sessions" on public.live_sessions;
drop policy if exists "student_upsert_response_when_unlocked" on public.responses;
drop policy if exists "student_update_response_when_unlocked" on public.responses;
drop policy if exists "instructor_read_responses" on public.responses;
drop policy if exists "instructor_manage_responses" on public.responses;

-- سياسات الأستاذ المسجّل (Authenticated Instructor)
create policy "instructor_manage_sections" on public.sections
  for all using (auth.uid() = instructor_id) with check (auth.uid() = instructor_id);

create policy "instructor_manage_students" on public.students
  for all using (
    exists (select 1 from public.sections s where s.id = students.section_id and s.instructor_id = auth.uid())
  );

create policy "instructor_manage_sessions" on public.live_sessions
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "instructor_manage_responses" on public.responses
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- السماح للطلاب بقراءة حالة الجلسة النشطة (للتزامن اللحظي مع المحطة والقفل والإظهار)
create policy "public_read_active_sessions" on public.live_sessions
  for select using (is_active = true);

-- دالة آمنة لانضمام الطالب والتحقق من رقمه الجامعي دون كشف كشف الشعبة كاملًا
create or replace function public.join_live_session(
  p_session_code text,
  p_student_id text,
  p_student_name text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.live_sessions%rowtype;
  v_clean_id text := trim(coalesce(p_student_id, ''));
  v_clean_name text := trim(coalesce(p_student_name, ''));
  v_match jsonb;
begin
  if v_clean_id = '' then
    return jsonb_build_object('ok', false, 'reason', 'missing_id');
  end if;

  select * into v_session
  from public.live_sessions
  where session_code = trim(p_session_code) and is_active = true
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'session_not_found');
  end if;

  -- البحث في كشف الشعبة المرفق بالجلسة
  select elem into v_match
  from jsonb_array_elements(coalesce(v_session.roster, '[]'::jsonb)) as elem
  where elem->>'student_id' = v_clean_id
  limit 1;

  if v_match is not null then
    return jsonb_build_object(
      'ok', true,
      'student', jsonb_build_object(
        'student_id', v_match->>'student_id',
        'username', coalesce(v_match->>'username', v_match->>'student_id'),
        'name', coalesce(v_match->>'name', v_clean_id)
      ),
      'session', jsonb_build_object(
        'session_code', v_session.session_code,
        'lesson_id', v_session.lesson_id,
        'current_station', v_session.current_station,
        'is_locked', v_session.is_locked,
        'reveal_answer', v_session.reveal_answer
      )
    );
  end if;

  if not v_session.allow_open_join then
    return jsonb_build_object('ok', false, 'reason', 'not_in_roster');
  end if;

  return jsonb_build_object(
    'ok', true,
    'student', jsonb_build_object(
      'student_id', v_clean_id,
      'username', 's' || v_clean_id,
      'name', case when v_clean_name <> '' then v_clean_name else 'طالب #' || v_clean_id end
    ),
    'session', jsonb_build_object(
      'session_code', v_session.session_code,
      'lesson_id', v_session.lesson_id,
      'current_station', v_session.current_station,
      'is_locked', v_session.is_locked,
      'reveal_answer', v_session.reveal_answer
    )
  );
end;
$$;

-- دالة آمنة لإرسال/تحديث استجابة الطالب مع التحقق من حالة القفل
create or replace function public.submit_student_response(
  p_session_code text,
  p_student_id text,
  p_student_name text,
  p_activity_id text,
  p_payload jsonb,
  p_is_correct boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.live_sessions%rowtype;
  v_clean_id text := trim(coalesce(p_student_id, ''));
begin
  select * into v_session
  from public.live_sessions
  where session_code = trim(p_session_code) and is_active = true
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'session_not_found');
  end if;

  if v_session.is_locked then
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;

  insert into public.responses (
    session_code, student_id, student_name, activity_id, payload, is_correct, updated_at
  )
  values (
    v_session.session_code,
    v_clean_id,
    coalesce(nullif(trim(p_student_name), ''), 'طالب #' || v_clean_id),
    p_activity_id,
    p_payload,
    p_is_correct,
    now()
  )
  on conflict (session_code, student_id, activity_id)
  do update set
    student_name = excluded.student_name,
    payload = excluded.payload,
    is_correct = excluded.is_correct,
    updated_at = now();

  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.join_live_session(text, text, text) to anon, authenticated;
grant execute on function public.submit_student_response(text, text, text, text, jsonb, boolean) to anon, authenticated;
