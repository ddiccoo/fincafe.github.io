-- Jalankan SETELAH schema.sql dan tambah-qr.sql
alter table public.pesanan add column dapur text not null default 'antri' check (dapur in ('antri','dimasak','siap','disajikan'));
grant update (dapur) on public.pesanan to authenticated;
create table public.pelanggan (id bigint generated always as identity primary key, nama text not null, hp text not null unique, catatan text not null default '');
create table public.reservasi (id bigint generated always as identity primary key, nama text not null, hp text not null default '', waktu timestamptz not null,
  orang int not null check (orang > 0), meja text not null default '', status text not null default 'dipesan' check (status in ('dipesan','datang','batal')));
alter table public.pelanggan enable row level security;
alter table public.reservasi enable row level security;
create policy staf_pelanggan on public.pelanggan for all to authenticated using (public.peran() is not null) with check (public.peran() is not null);
create policy staf_reservasi on public.reservasi for all to authenticated using (public.peran() is not null) with check (public.peran() is not null);
revoke all on public.pelanggan, public.reservasi from anon, authenticated;
grant select, insert, update, delete on public.pelanggan, public.reservasi to authenticated;
alter publication supabase_realtime add table public.pelanggan, public.reservasi;
