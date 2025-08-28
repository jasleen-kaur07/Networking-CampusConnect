export const config = {
  supabase: {
    url: 'https://knteowbkrfubvvhujore.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtudGVvd2JrcmZ1YnZ2aHVqb3JlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2NjAzMjYsImV4cCI6MjA3MTIzNjMyNn0.qY4vhN2aVtBbJS5KlXYqdhqhl684Ql0A-zz68Oxid08',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '', // You'll need this for admin operations
  },
  database: {
    url: process.env.DATABASE_URL || (process.env.NODE_ENV === 'development' 
      ? 'postgresql://postgres:23June@1999@db.knteowbkrfubvvhujore.supabase.co:5432/postgres?sslmode=no-verify'
      : 'postgresql://postgres:23June@1999@db.knteowbkrfubvvhujore.supabase.co:5432/postgres?sslmode=require'
    ),
  },
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
}
