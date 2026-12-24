-- Makes searching for people by name quick, also with millions of accounts.
--
-- Searching works without this, only slower, so it can be run before or after
-- deploying. Idempotent, and it changes no data.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- The name others see. Has to stay the same as SHOWN_NAME in utils/users.js.
CREATE INDEX IF NOT EXISTS userlogin_shown_name_trgm
  ON userlogin USING gin (lower(COALESCE(NULLIF(name, ''), username)) gin_trgm_ops);
