CREATE TABLE notification_recipient (
  id integer PRIMARY KEY CHECK (id = 1),
  email varchar(254) NOT NULL
);

ALTER TABLE notification_recipient ENABLE ROW LEVEL SECURITY;
