CREATE TABLE email_preferences (
  id integer PRIMARY KEY CHECK (id = 1),
  disabled text[] NOT NULL DEFAULT '{}',
  revision integer NOT NULL DEFAULT 0
);
INSERT INTO email_preferences (id) VALUES (1);
ALTER TABLE email_preferences ENABLE ROW LEVEL SECURITY;

ALTER TABLE notification_outbox DROP CONSTRAINT notification_outbox_status_check,
  ADD CONSTRAINT notification_outbox_status_check CHECK (status IN ('queued', 'sent', 'failed', 'suppressed'));
