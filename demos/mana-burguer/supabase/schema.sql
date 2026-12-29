-- ============================================================================
-- Maná Burguer (Hamburgueria Alto das Dunas) — Banco em Nuvem (Supabase)
-- Instruções:
--   1. Crie um projeto gratuito em https://supabase.com
--   2. Abra o menu "SQL Editor" -> "New query"
--   3. Cole todo este arquivo e clique em "Run"
--   4. Copie a "Project URL" e a "Publishable / anon key" para js/cloud-config.js
-- ============================================================================

create sequence if not exists public.mana_order_seq start with 1001 increment by 1;

create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  admin_pin text not null default '1234',
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id, admin_pin)
values (1, '1234')
on conflict (id) do nothing;

create table if not exists public.accounts (
  phone text primary key,
  name text not null,
  address text not null default '',
  neighborhood text not null default '',
  reference text not null default '',
  favorites jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  phone text not null references public.accounts(phone) on update cascade,
  customer_name text not null,
  mode text not null default 'delivery' check (mode in ('delivery', 'retirada', 'mesa')),
  address text not null default '',
  neighborhood text not null default '',
  reference text not null default '',
  payment text not null default 'Pix',
  change_for text not null default '',
  notes text not null default '',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null default 0,
  status text not null default 'enviado' check (status in ('enviado', 'preparando', 'saiu', 'concluido', 'cancelado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mana_orders_phone_created on public.orders (phone, created_at desc);
create index if not exists idx_mana_orders_created on public.orders (created_at desc);

alter table public.store_settings enable row level security;
alter table public.accounts enable row level security;
alter table public.orders enable row level security;

create or replace function public._mana_account_json(a public.accounts)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'phone', a.phone,
    'name', a.name,
    'address', a.address,
    'neighborhood', a.neighborhood,
    'reference', a.reference,
    'favorites', coalesce(a.favorites, '[]'::jsonb),
    'createdAt', a.created_at,
    'updatedAt', a.updated_at
  );
$$;

create or replace function public._mana_order_json(o public.orders)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'id', o.id,
    'phone', o.phone,
    'customerName', o.customer_name,
    'mode', o.mode,
    'address', o.address,
    'neighborhood', o.neighborhood,
    'reference', o.reference,
    'payment', o.payment,
    'changeFor', o.change_for,
    'notes', o.notes,
    'items', coalesce(o.items, '[]'::jsonb),
    'subtotal', (o.subtotal)::float8,
    'status', o.status,
    'createdAt', o.created_at,
    'updatedAt', o.updated_at
  );
$$;

create or replace function public.mana_register_account(
  p_phone text,
  p_name text,
  p_address text default null,
  p_neighborhood text default null,
  p_reference text default null,
  p_favorites jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text := left(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 11);
  v_name text := btrim(coalesce(p_name, ''));
  v_existing public.accounts;
  v_acc public.accounts;
  v_is_existing boolean := false;
  v_orders jsonb;
begin
  if char_length(v_name) < 2 then
    raise exception 'Informe seu nome completo (pelo menos 2 letras).';
  end if;
  if char_length(v_phone) < 10 then
    raise exception 'Informe um número de telefone válido com DDD (10 ou 11 dígitos).';
  end if;

  select * into v_existing from public.accounts where phone = v_phone;
  v_is_existing := found;

  insert into public.accounts (phone, name, address, neighborhood, reference, favorites, created_at, updated_at)
  values (
    v_phone,
    v_name,
    coalesce(btrim(p_address), ''),
    coalesce(btrim(p_neighborhood), ''),
    coalesce(btrim(p_reference), ''),
    coalesce(p_favorites, '[]'::jsonb),
    now(),
    now()
  )
  on conflict (phone) do update set
    name = excluded.name,
    address = case when p_address is not null then btrim(p_address) else public.accounts.address end,
    neighborhood = case when p_neighborhood is not null then btrim(p_neighborhood) else public.accounts.neighborhood end,
    reference = case when p_reference is not null then btrim(p_reference) else public.accounts.reference end,
    favorites = case when p_favorites is not null then p_favorites else public.accounts.favorites end,
    updated_at = now()
  returning * into v_acc;

  select coalesce(jsonb_agg(public._mana_order_json(o) order by o.created_at desc), '[]'::jsonb)
  into v_orders
  from public.orders o
  where o.phone = v_phone;

  return jsonb_build_object(
    'account', public._mana_account_json(v_acc),
    'orders', v_orders,
    'isExisting', v_is_existing
  );
end;
$$;

create or replace function public.mana_get_account(p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text := left(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 11);
  v_acc public.accounts;
  v_orders jsonb;
begin
  if char_length(v_phone) < 10 then
    return jsonb_build_object('found', false, 'error', 'Telefone inválido.');
  end if;

  select * into v_acc from public.accounts where phone = v_phone;
  if not found then
    return jsonb_build_object('found', false, 'error', 'Nenhuma conta encontrada com este telefone.');
  end if;

  select coalesce(jsonb_agg(public._mana_order_json(o) order by o.created_at desc), '[]'::jsonb)
  into v_orders
  from public.orders o
  where o.phone = v_phone;

  return jsonb_build_object(
    'found', true,
    'account', public._mana_account_json(v_acc),
    'orders', v_orders
  );
end;
$$;

create or replace function public.mana_update_favorites(p_phone text, p_favorites jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text := left(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 11);
begin
  update public.accounts
  set favorites = coalesce(p_favorites, '[]'::jsonb),
      updated_at = now()
  where phone = v_phone;

  return jsonb_build_object('ok', true, 'favorites', coalesce(p_favorites, '[]'::jsonb));
end;
$$;

create or replace function public.mana_create_order(
  p_phone text,
  p_customer_name text,
  p_mode text,
  p_address text,
  p_neighborhood text,
  p_reference text,
  p_payment text,
  p_change_for text,
  p_notes text,
  p_save_address boolean,
  p_items jsonb,
  p_subtotal numeric
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text := left(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 11);
  v_name text := btrim(coalesce(p_customer_name, ''));
  v_mode text := case when p_mode in ('retirada', 'mesa') then p_mode else 'delivery' end;
  v_order_id text;
  v_acc public.accounts;
  v_order public.orders;
  v_orders jsonb;
begin
  if char_length(v_name) < 2 then
    raise exception 'Informe seu nome para registrar o pedido.';
  end if;
  if char_length(v_phone) < 10 then
    raise exception 'Informe seu telefone com DDD para vincular à conta.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Seu carrinho está vazio.';
  end if;

  insert into public.accounts (phone, name, address, neighborhood, reference, created_at, updated_at)
  values (
    v_phone,
    v_name,
    case when p_save_address then btrim(coalesce(p_address, '')) else '' end,
    case when p_save_address then btrim(coalesce(p_neighborhood, '')) else '' end,
    case when p_save_address then btrim(coalesce(p_reference, '')) else '' end,
    now(),
    now()
  )
  on conflict (phone) do update set
    name = excluded.name,
    address = case when p_save_address and btrim(coalesce(p_address, '')) <> '' then btrim(p_address) else public.accounts.address end,
    neighborhood = case when p_save_address and btrim(coalesce(p_neighborhood, '')) <> '' then btrim(p_neighborhood) else public.accounts.neighborhood end,
    reference = case when p_save_address and btrim(coalesce(p_reference, '')) <> '' then btrim(p_reference) else public.accounts.reference end,
    updated_at = now()
  returning * into v_acc;

  v_order_id := 'MB-' || nextval('public.mana_order_seq')::text;

  insert into public.orders (
    id, phone, customer_name, mode, address, neighborhood, reference,
    payment, change_for, notes, items, subtotal, status, created_at, updated_at
  )
  values (
    v_order_id,
    v_phone,
    v_name,
    v_mode,
    btrim(coalesce(p_address, '')),
    btrim(coalesce(p_neighborhood, '')),
    btrim(coalesce(p_reference, '')),
    coalesce(nullif(btrim(p_payment), ''), 'Pix'),
    btrim(coalesce(p_change_for, '')),
    btrim(coalesce(p_notes, '')),
    p_items,
    coalesce(p_subtotal, 0),
    'enviado',
    now(),
    now()
  )
  returning * into v_order;

  select coalesce(jsonb_agg(public._mana_order_json(o) order by o.created_at desc), '[]'::jsonb)
  into v_orders
  from public.orders o
  where o.phone = v_phone;

  return jsonb_build_object(
    'order', public._mana_order_json(v_order),
    'account', public._mana_account_json(v_acc),
    'orders', v_orders
  );
end;
$$;

create or replace function public.mana_customer_mark_received(p_phone text, p_order_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text := left(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 11);
  v_order public.orders;
begin
  update public.orders
  set status = 'concluido',
      updated_at = now()
  where id = p_order_id
    and phone = v_phone
    and status <> 'cancelado'
  returning * into v_order;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Pedido não encontrado.');
  end if;

  return jsonb_build_object('ok', true, 'order', public._mana_order_json(v_order));
end;
$$;

create or replace function public.mana_admin_overview(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_orders jsonb;
  v_accounts jsonb;
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('authorized', false, 'error', 'PIN do lojista incorreto.');
  end if;

  select coalesce(jsonb_agg(public._mana_order_json(o) order by o.created_at desc), '[]'::jsonb)
  into v_orders
  from public.orders o;

  select coalesce(jsonb_agg(public._mana_account_json(a) order by a.created_at desc), '[]'::jsonb)
  into v_accounts
  from public.accounts a;

  return jsonb_build_object(
    'authorized', true,
    'orders', v_orders,
    'accounts', v_accounts
  );
end;
$$;

create or replace function public.mana_admin_update_order_status(
  p_pin text,
  p_order_id text,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_order public.orders;
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('ok', false, 'error', 'PIN do lojista incorreto.');
  end if;

  if p_status not in ('enviado', 'preparando', 'saiu', 'concluido', 'cancelado') then
    return jsonb_build_object('ok', false, 'error', 'Status inválido.');
  end if;

  update public.orders
  set status = p_status,
      updated_at = now()
  where id = p_order_id
  returning * into v_order;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Pedido não encontrado.');
  end if;

  return jsonb_build_object('ok', true, 'order', public._mana_order_json(v_order));
end;
$$;

create or replace function public.mana_admin_delete_order(p_pin text, p_order_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('ok', false, 'error', 'PIN do lojista incorreto.');
  end if;

  delete from public.orders where id = p_order_id;
  return jsonb_build_object('ok', true, 'id', p_order_id);
end;
$$;

create or replace function public.mana_admin_change_pin(p_current_pin text, p_new_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_next text := btrim(coalesce(p_new_pin, ''));
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_current_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('ok', false, 'error', 'PIN atual incorreto.');
  end if;
  if char_length(v_next) < 4 or char_length(v_next) > 12 then
    return jsonb_build_object('ok', false, 'error', 'O novo PIN deve ter entre 4 e 12 caracteres.');
  end if;

  update public.store_settings
  set admin_pin = v_next,
      updated_at = now()
  where id = 1;

  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.mana_register_account(text, text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.mana_get_account(text) to anon, authenticated;
grant execute on function public.mana_update_favorites(text, jsonb) to anon, authenticated;
grant execute on function public.mana_create_order(text, text, text, text, text, text, text, text, text, boolean, jsonb, numeric) to anon, authenticated;
grant execute on function public.mana_customer_mark_received(text, text) to anon, authenticated;
grant execute on function public.mana_admin_overview(text) to anon, authenticated;
grant execute on function public.mana_admin_update_order_status(text, text, text) to anon, authenticated;
grant execute on function public.mana_admin_delete_order(text, text) to anon, authenticated;
grant execute on function public.mana_admin_change_pin(text, text) to anon, authenticated;

-- Módulo Financeiro: Despesas de Insumos & Custos da Ficha Técnica
create table if not exists public.supply_expenses (
  id text primary key,
  expense_date date not null default current_date,
  category text not null default 'operacional',
  supply_id text not null default '',
  item_name text not null,
  qty numeric(10, 2) not null default 1,
  unit text not null default 'un',
  unit_price numeric(10, 2) not null default 0,
  total_cost numeric(10, 2) not null default 0,
  supplier text not null default '',
  payment text not null default 'Pix',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mana_expenses_date on public.supply_expenses (expense_date desc, created_at desc);

create table if not exists public.supply_catalog_costs (
  id integer primary key default 1 check (id = 1),
  costs jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.supply_catalog_costs (id, costs)
values (1, '{}'::jsonb)
on conflict (id) do nothing;

alter table public.supply_expenses enable row level security;
alter table public.supply_catalog_costs enable row level security;

create or replace function public._mana_expense_json(e public.supply_expenses)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'id', e.id,
    'date', to_char(e.expense_date, 'YYYY-MM-DD'),
    'category', e.category,
    'supplyId', e.supply_id,
    'itemName', e.item_name,
    'qty', (e.qty)::float8,
    'unit', e.unit,
    'unitPrice', (e.unit_price)::float8,
    'totalCost', (e.total_cost)::float8,
    'supplier', e.supplier,
    'payment', e.payment,
    'notes', e.notes,
    'createdAt', e.created_at,
    'updatedAt', e.updated_at
  );
$$;

create or replace function public.mana_admin_get_finance(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_expenses jsonb;
  v_costs jsonb;
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('authorized', false, 'error', 'PIN do lojista incorreto.');
  end if;

  select coalesce(jsonb_agg(public._mana_expense_json(e) order by e.expense_date desc, e.created_at desc), '[]'::jsonb)
  into v_expenses
  from public.supply_expenses e;

  select coalesce(costs, '{}'::jsonb) into v_costs from public.supply_catalog_costs where id = 1;

  return jsonb_build_object(
    'authorized', true,
    'expenses', v_expenses,
    'supplyCosts', coalesce(v_costs, '{}'::jsonb)
  );
end;
$$;

create or replace function public.mana_admin_save_expense(p_pin text, p_expense jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_id text;
  v_row public.supply_expenses;
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('ok', false, 'error', 'PIN do lojista incorreto.');
  end if;

  v_id := coalesce(nullif(btrim(p_expense->>'id'), ''), 'EXP-' || extract(epoch from now())::bigint::text);

  insert into public.supply_expenses (
    id, expense_date, category, supply_id, item_name, qty, unit,
    unit_price, total_cost, supplier, payment, notes, created_at, updated_at
  )
  values (
    v_id,
    coalesce(nullif(btrim(p_expense->>'date'), '')::date, current_date),
    coalesce(nullif(btrim(p_expense->>'category'), ''), 'operacional'),
    coalesce(btrim(p_expense->>'supplyId'), ''),
    btrim(coalesce(p_expense->>'itemName', '')),
    greatest(0.01, coalesce((p_expense->>'qty')::numeric, 1)),
    coalesce(nullif(btrim(p_expense->>'unit'), ''), 'un'),
    coalesce((p_expense->>'unitPrice')::numeric, 0),
    coalesce((p_expense->>'totalCost')::numeric, 0),
    coalesce(btrim(p_expense->>'supplier'), ''),
    coalesce(nullif(btrim(p_expense->>'payment'), ''), 'Pix'),
    coalesce(btrim(p_expense->>'notes'), ''),
    now(),
    now()
  )
  on conflict (id) do update set
    expense_date = excluded.expense_date,
    category = excluded.category,
    supply_id = excluded.supply_id,
    item_name = excluded.item_name,
    qty = excluded.qty,
    unit = excluded.unit,
    unit_price = excluded.unit_price,
    total_cost = excluded.total_cost,
    supplier = excluded.supplier,
    payment = excluded.payment,
    notes = excluded.notes,
    updated_at = now()
  returning * into v_row;

  return jsonb_build_object('ok', true, 'expense', public._mana_expense_json(v_row));
end;
$$;

create or replace function public.mana_admin_delete_expense(p_pin text, p_expense_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('ok', false, 'error', 'PIN do lojista incorreto.');
  end if;

  delete from public.supply_expenses where id = p_expense_id;
  return jsonb_build_object('ok', true, 'id', p_expense_id);
end;
$$;

create or replace function public.mana_admin_save_supply_costs(p_pin text, p_costs jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('ok', false, 'error', 'PIN do lojista incorreto.');
  end if;

  insert into public.supply_catalog_costs (id, costs, updated_at)
  values (1, coalesce(p_costs, '{}'::jsonb), now())
  on conflict (id) do update set
    costs = excluded.costs,
    updated_at = now();

  return jsonb_build_object('ok', true, 'supplyCosts', coalesce(p_costs, '{}'::jsonb));
end;
$$;

grant execute on function public.mana_admin_get_finance(text) to anon, authenticated;
grant execute on function public.mana_admin_save_expense(text, jsonb) to anon, authenticated;
grant execute on function public.mana_admin_delete_expense(text, text) to anon, authenticated;
grant execute on function public.mana_admin_save_supply_costs(text, jsonb) to anon, authenticated;

-- ============================================================================
-- Controle de Disponibilidade de Itens no Cardápio (Aba Disponibilidade)
-- ============================================================================
alter table public.store_settings
  add column if not exists unavailable_items jsonb not null default '[]'::jsonb;

create or replace function public.mana_get_availability()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_unavail jsonb;
begin
  select coalesce(unavailable_items, '[]'::jsonb) into v_unavail from public.store_settings where id = 1;
  return jsonb_build_object('unavailableItems', coalesce(v_unavail, '[]'::jsonb));
end;
$$;

create or replace function public.mana_admin_set_availability(p_pin text, p_unavailable jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_pin text; v_clean jsonb := coalesce(p_unavailable, '[]'::jsonb);
begin
  select admin_pin into v_pin from public.store_settings where id = 1;
  if coalesce(p_pin, '') <> coalesce(v_pin, '1234') then
    return jsonb_build_object('ok', false, 'error', 'PIN do lojista incorreto.');
  end if;
  update public.store_settings set unavailable_items = v_clean, updated_at = now() where id = 1;
  return jsonb_build_object('ok', true, 'unavailableItems', v_clean);
end;
$$;

grant execute on function public.mana_get_availability() to anon, authenticated;
grant execute on function public.mana_admin_set_availability(text, jsonb) to anon, authenticated;
