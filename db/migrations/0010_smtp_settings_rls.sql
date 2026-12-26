-- The privileged app connection owns this table; other roles have no row policy.
ALTER TABLE smtp_settings ENABLE ROW LEVEL SECURITY;
