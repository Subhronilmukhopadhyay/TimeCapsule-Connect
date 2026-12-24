-- Lets an account exist without a phone number or a date of birth.
--
-- Google does not provide either, so on a database where these columns are
-- required every first sign-in with Google failed. The phone number is also
-- optional on the sign-up form. Idempotent, and it changes no data.

ALTER TABLE userlogin ALTER COLUMN phone_no DROP NOT NULL;
ALTER TABLE userlogin ALTER COLUMN date_of_birth DROP NOT NULL;
