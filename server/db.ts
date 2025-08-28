import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@shared/schema";
import { config } from './config';

// For development, disable SSL verification
if (config.nodeEnv === 'development') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

// Create connection string with appropriate SSL settings
const getConnectionString = () => {
  if (config.nodeEnv === 'development') {
    // Development: Use direct connection without SSL verification
    return 'postgresql://postgres:23June@1999@db.knteowbkrfubvvhujore.supabase.co:5432/postgres?sslmode=no-verify';
  } else {
    // Production: Use secure connection
    return 'postgresql://postgres:23June@1999@db.knteowbkrfubvvhujore.supabase.co:5432/postgres?sslmode=require';
  }
};

// Create postgres client
const client = postgres(getConnectionString(), {
  ssl: config.nodeEnv === 'development' ? false : 'require',
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10
});

export const db = drizzle(client, { schema });

// Export client for manual queries if needed
export { client };