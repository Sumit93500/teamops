-- Forward-only Step 1c migration: track email_outbox delivery status and scrub any stored tokens

ALTER TABLE email_outbox
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'sent', 'failed')),
  ADD COLUMN IF NOT EXISTS sent_at TIMESTAMPTZ;

UPDATE email_outbox
SET body = regexp_replace(body, '([?&]token=)[^&\s]+', '\1[scrubbed]', 'g')
WHERE body ~ '[?&]token=[^&\s]+';
