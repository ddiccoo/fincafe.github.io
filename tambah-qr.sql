-- Jalankan SETELAH schema.sql (SQL Editor > Run)
create table public.meja (id bigint generated always as identity primary key, nama text not null unique, token uuid not null unique default gen_random_uuid());
create table public.pesanan (id bigint generated always as identity primary key, meja text not null, items jsonb not null,
  catatan text not null default '', status text not null default 'baru' check (status in ('baru','diproses','selesai','batal')), dibuat timestamptz not null default now());
alter table public.meja enable row level security;
alter table public.pesanan enable row level security;
create policy baca_meja on public.meja for select to authenticated using (public.peran() is not null);
create policy ubah_meja on public.meja for all to authenticated using (public.peran() = 'pemilik') with check (public.peran() = 'pemilik');
create policy staf_pesanan on public.pesanan for all to authenticated using (public.peran() is not null) with check (public.peran() is not null);
revoke all on public.meja, public.pesanan from anon, authenticated;
grant select, insert, delete on public.meja to authenticated;
grant select, update (status) on public.pesanan to authenticated;

create function public.menu_tamu(p_token uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_meja text;
begin
  select nama into v_meja from public.meja where token = p_token;
  if v_meja is null then raise exception 'QR tidak berlaku'; end if;
  return jsonb_build_object('meja', v_meja,
    'set', (select data - 'logo' from public.pengaturan where id = 1),
    'menu', coalesce((select jsonb_agg(to_jsonb(m) order by m.kat, m.id) from public.menu m where m.ada), '[]'));
end $$;

create function public.pesan_tamu(p_token uuid, p_items jsonb, p_catatan text) returns bigint language plpgsql security definer set search_path = '' as $$
declare v_meja text; i jsonb; m public.menu; q int; baris jsonb := '[]'; v_id bigint;
begin
  select nama into v_meja from public.meja where token = p_token for update;
  if v_meja is null then raise exception 'QR tidak berlaku'; end if;
  if (select count(*) from public.pesanan where meja = v_meja and status = 'baru') >= 3 then
    raise exception 'Masih ada pesanan menunggu. Silakan hubungi kasir'; end if;
  if jsonb_array_length(p_items) not between 1 and 30 then raise exception 'Pesanan kosong atau terlalu banyak'; end if;
  for i in select * from jsonb_array_elements(p_items) loop
    q := (i->>'q')::int;
    select * into m from public.menu where id = (i->>'id')::bigint and ada;
    if m.id is null or q is null or q not between 1 and 20 then raise exception 'Menu habis atau jumlah salah'; end if;
    baris := baris || jsonb_build_object('id', m.id, 'nama', m.nama, 'q', q);
  end loop;
  insert into public.pesanan (meja, items, catatan) values (v_meja, baris, left(coalesce(p_catatan, ''), 200)) returning id into v_id;
  return v_id;
end $$;

revoke execute on function public.menu_tamu, public.pesan_tamu from public;
grant execute on function public.menu_tamu, public.pesan_tamu to anon, authenticated;
alter publication supabase_realtime add table public.meja, public.pesanan;
