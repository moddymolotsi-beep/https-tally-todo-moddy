create table lists (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100)
);
create table items (
  id bigint generated always as identity primary key,
  list_id bigint not null references lists on delete cascade,
  text text not null check (length(trim(text)) between 1 and 500),
  done boolean not null default false
);
alter table lists enable row level security;
alter table items enable row level security;
create policy own_lists on lists for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_items on items for all to authenticated
  using (exists (select 1 from lists l where l.id = list_id and l.user_id = auth.uid()))
  with check (exists (select 1 from lists l where l.id = list_id and l.user_id = auth.uid()));
grant select, insert, update, delete on lists, items to authenticated;
