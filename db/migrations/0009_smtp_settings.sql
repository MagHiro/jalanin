CREATE TABLE smtp_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  encrypted_settings text NOT NULL
);
