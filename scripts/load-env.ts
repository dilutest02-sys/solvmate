import { config } from 'dotenv';

// `.env.local` holds local Neon connection strings and other machine-local
// secrets. Load it first so it takes precedence over committed `.env` values.
config({ path: '.env.local', quiet: true });
config({ quiet: true });
