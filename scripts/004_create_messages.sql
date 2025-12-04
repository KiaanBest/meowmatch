-- Create conversations table
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  cat_id uuid not null references public.cats(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(cat_id, user_id)
);

-- Enable Row Level Security
alter table public.conversations enable row level security;

-- RLS Policies for conversations
create policy "conversations_select_participant"
  on public.conversations for select
  using (auth.uid() = user_id or auth.uid() = owner_id);

create policy "conversations_insert_user"
  on public.conversations for insert
  with check (auth.uid() = user_id);

-- Create messages table
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.messages enable row level security;

-- RLS Policies for messages
create policy "messages_select_participant"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations
      where id = conversation_id
      and (user_id = auth.uid() or owner_id = auth.uid())
    )
  );

create policy "messages_insert_participant"
  on public.messages for insert
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.conversations
      where id = conversation_id
      and (user_id = auth.uid() or owner_id = auth.uid())
    )
  );

-- Create indexes for performance
create index if not exists conversations_cat_id_idx on public.conversations(cat_id);
create index if not exists conversations_user_id_idx on public.conversations(user_id);
create index if not exists conversations_owner_id_idx on public.conversations(owner_id);
create index if not exists messages_conversation_id_idx on public.messages(conversation_id);
create index if not exists messages_created_at_idx on public.messages(created_at);
