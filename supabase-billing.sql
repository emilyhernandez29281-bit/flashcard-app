-- Sandbox billing only. Run this entire file in Supabase > SQL Editor.
-- This records subscription status; it does not yet enforce feature limits.
begin;

create table if not exists public.billing_subscriptions (
    stripe_subscription_id text primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    stripe_customer_id text not null,
    stripe_price_id text not null,
    status text not null,
    current_period_end timestamptz,
    cancel_at_period_end boolean not null default false,
    is_pro_price boolean not null default false,
    livemode boolean not null default false check (livemode = false),
    stripe_event_created bigint not null,
    updated_at timestamptz not null default now()
);
alter table public.billing_subscriptions add column if not exists cancel_at timestamptz;
create index if not exists billing_subscriptions_user_idx
    on public.billing_subscriptions(user_id);

create table if not exists public.billing_webhook_events (
    event_id text primary key,
    event_type text not null,
    processed_at timestamptz not null default now()
);

alter table public.billing_subscriptions enable row level security;
alter table public.billing_webhook_events enable row level security;
revoke all on public.billing_subscriptions, public.billing_webhook_events from anon, authenticated;
grant select on public.billing_subscriptions to authenticated;
grant all on public.billing_subscriptions, public.billing_webhook_events to service_role;

drop policy if exists "Read own billing subscriptions" on public.billing_subscriptions;
create policy "Read own billing subscriptions"
    on public.billing_subscriptions for select to authenticated
    using ((select auth.uid()) = user_id);

-- Only the webhook backend may call this. Event receipt and update are atomic,
-- so a failed update can be retried, while duplicate deliveries are harmless.
create or replace function public.apply_billing_webhook(p_event jsonb, p_subscription jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if (p_event->>'livemode')::boolean is distinct from false
       or (p_subscription->>'livemode')::boolean is distinct from false then
        raise exception 'Only sandbox billing is supported';
    end if;

    insert into public.billing_webhook_events(event_id, event_type)
    values (p_event->>'id', p_event->>'type')
    on conflict do nothing;
    if not found then return; end if;

    insert into public.billing_subscriptions (
        stripe_subscription_id, user_id, stripe_customer_id, stripe_price_id,
        status, current_period_end, cancel_at_period_end, cancel_at, is_pro_price,
        livemode, stripe_event_created
    ) values (
        p_subscription->>'id', (p_subscription->>'user_id')::uuid,
        p_subscription->>'customer_id', p_subscription->>'price_id',
        p_subscription->>'status',
        case when p_subscription->>'current_period_end' is null then null
             else to_timestamp((p_subscription->>'current_period_end')::double precision) end,
        (p_subscription->>'cancel_at_period_end')::boolean,
        case when p_subscription->>'cancel_at' is null then null
             else to_timestamp((p_subscription->>'cancel_at')::double precision) end,
        (p_subscription->>'is_pro_price')::boolean,
        false, (p_event->>'created')::bigint
    )
    on conflict (stripe_subscription_id) do update set
        stripe_price_id = excluded.stripe_price_id,
        status = excluded.status,
        current_period_end = excluded.current_period_end,
        cancel_at_period_end = excluded.cancel_at_period_end,
        cancel_at = excluded.cancel_at,
        is_pro_price = excluded.is_pro_price,
        stripe_event_created = excluded.stripe_event_created,
        updated_at = now()
    where public.billing_subscriptions.stripe_event_created <= excluded.stripe_event_created
      and public.billing_subscriptions.user_id = excluded.user_id
      and (public.billing_subscriptions.status <> 'canceled' or excluded.status = 'canceled');
end;
$$;

revoke all on function public.apply_billing_webhook(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.apply_billing_webhook(jsonb, jsonb) to service_role;

-- Keep access aligned with an explicit cancellation date, even if a later
-- cancellation webhook is delayed. Also used by the account-limit triggers.
create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;
create or replace function app_private.has_pro(p_user_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
        select 1 from public.billing_subscriptions
        where user_id = p_user_id and is_pro_price and not livemode
          and status in ('active', 'trialing')
          and current_period_end > now()
          and (cancel_at is null or cancel_at > now())
    );
$$;
revoke all on function app_private.has_pro(uuid) from public, anon, authenticated;

commit;
