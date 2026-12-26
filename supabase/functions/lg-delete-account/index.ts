// Deployed to Supabase as "lg-delete-account" (verify_jwt = true). See Supabase dashboard for the live copy.
// Checks the caller's JWT, requires the word DELETE and the member's own email,
// removes personal data and the auth user, then appends a SHA-256 chained
// lg_audit_log row (anonymous user_id only). Existing audit rows are never edited.
