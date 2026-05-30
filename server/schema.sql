-- Run this SQL in your Supabase / Postgres database.

create extension if not exists pgcrypto;

create table users (
  id text primary key,
  username text not null unique,
  full_name text not null,
  password_hash text not null,
  token text not null unique,
  role text not null check (role in ('superadmin', 'admin', 'public')),
  car_color text not null,
  assigned_building_id uuid,
  status text not null default 'active' check (status in ('active', 'pending', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index users_assigned_building_id_idx on users (assigned_building_id) where assigned_building_id is not null;

create table buildings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  admin_user_id text unique,
  root_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table floors (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references buildings(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table rooms (
  id uuid primary key default gen_random_uuid(),
  floor_id uuid not null references floors(id) on delete cascade,
  name text not null,
  file_key text,
  size bigint,
  mime_type text,
  uploaded_by text references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table admin_requests (
  id uuid primary key default gen_random_uuid(),
  requester_user_id text not null references users(id),
  type text not null check (type in ('request_assignment', 'request_new_building', 'request_add_floor', 'request_delete_floor')),
  building_id uuid,
  floor_id uuid,
  details jsonb,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  handled_by_user_id text references users(id),
  response_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table city_config (
  id uuid primary key default gen_random_uuid(),
  root_type text not null check (root_type in ('localfs', 'azure_blob')),
  root_value text not null,
  updated_by_user_id text references users(id),
  updated_at timestamptz not null default now()
);

alter table buildings add constraint buildings_admin_user_id_fkey foreign key (admin_user_id) references users(id) on delete set null;
