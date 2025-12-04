-- Create cats table
create table if not exists public.cats (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  age integer not null,
  bio text not null,
  primary_photo_url text not null,
  photos jsonb default '[]'::jsonb, -- array of photo URLs
  personality_tags jsonb default '[]'::jsonb, -- array of tags like ["playful", "friendly", "quiet"]
  breed text,
  gender text check (gender in ('male', 'female', 'unknown')),
  color text,
  size text check (size in ('small', 'medium', 'large')),
  health_info text,
  special_needs text,
  owner_id uuid references public.profiles(id) on delete cascade,
  owner_type text not null check (owner_type in ('individual', 'shelter')),
  shelter_name text,
  location text,
  adoption_fee decimal(10,2),
  available boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.cats enable row level security;

-- RLS Policies for cats
create policy "cats_select_available"
  on public.cats for select
  using (available = true or auth.uid() = owner_id);

create policy "cats_insert_own"
  on public.cats for insert
  with check (auth.uid() = owner_id);

create policy "cats_update_own"
  on public.cats for update
  using (auth.uid() = owner_id);

create policy "cats_delete_own"
  on public.cats for delete
  using (auth.uid() = owner_id);

-- Create index for performance
create index if not exists cats_owner_id_idx on public.cats(owner_id);
create index if not exists cats_available_idx on public.cats(available);
