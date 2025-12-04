-- Create swipes table to track user interactions
create table if not exists public.swipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  cat_id uuid not null references public.cats(id) on delete cascade,
  direction text not null check (direction in ('left', 'right')),
  created_at timestamptz default now(),
  unique(user_id, cat_id)
);

-- Enable Row Level Security
alter table public.swipes enable row level security;

-- RLS Policies for swipes
create policy "swipes_select_own"
  on public.swipes for select
  using (auth.uid() = user_id);

create policy "swipes_insert_own"
  on public.swipes for insert
  with check (auth.uid() = user_id);

create policy "swipes_delete_own"
  on public.swipes for delete
  using (auth.uid() = user_id);

-- Create indexes for performance
create index if not exists swipes_user_id_idx on public.swipes(user_id);
create index if not exists swipes_cat_id_idx on public.swipes(cat_id);
create index if not exists swipes_direction_idx on public.swipes(direction);

-- Create view for favorites (right swipes)
create or replace view public.favorites as
select 
  s.id,
  s.user_id,
  s.cat_id,
  s.created_at,
  c.*
from public.swipes s
join public.cats c on s.cat_id = c.id
where s.direction = 'right';
