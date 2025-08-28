import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://knteowbkrfubvvhujore.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtudGVvd2JrcmZ1YnZ2aHVqb3JlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2NjAzMjYsImV4cCI6MjA3MTIzNjMyNn0.qY4vhN2aVtBbJS5KlXYqdhqhl684Ql0A-zz68Oxid08'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
