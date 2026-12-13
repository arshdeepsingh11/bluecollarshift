-- =====================================================================================
-- Blue Collar migration 0600 — invitation email delivery status.
-- The API stores the email provider's message id; a signed webhook from Resend marks the
-- invitation delivered, bounced or complained, so employers see a mistyped address at once.
-- Additive only. Rollback: supabase/ROLLBACK.md, section 0600.
-- =====================================================================================
alter table app.invitations
  add column if not exists email_message_id text check (email_message_id is null or char_length(email_message_id) <= 200),
  add column if not exists email_status text not null default 'sent'
    check (email_status in ('sent', 'failed', 'delivered', 'bounced', 'complained')),
  add column if not exists email_status_at timestamptz;
create unique index if not exists invitations_email_message_idx on app.invitations (email_message_id) where email_message_id is not null;
-- Existing rows: unknown history, keep the 'sent' default. Only the API's system role changes these columns.
