import { existsSync } from "node:fs";

// Integration tests run against the local Supabase stack (`npx supabase start`).
// Next skips .env.local when NODE_ENV=test, so load it explicitly.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
