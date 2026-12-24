-- Base table for a fresh local database. The repo only ships a migration that
-- alters userlogin, so this was worked out from the queries in the server code
-- and may differ from the hosted database. `npm run migrate` adds the rest.
CREATE TABLE IF NOT EXISTS userlogin (
  id            SERIAL PRIMARY KEY,
  name          TEXT,
  username      TEXT NOT NULL UNIQUE,
  email         TEXT NOT NULL UNIQUE,
  phone_no      TEXT,
  password      TEXT NOT NULL,
  date_of_birth DATE
);
