import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const missingDatabaseEnvVars = [] as string[]

if (!supabaseUrl) missingDatabaseEnvVars.push('SUPABASE_URL')
if (!supabaseServiceKey) missingDatabaseEnvVars.push('SUPABASE_SERVICE_ROLE_KEY')

export const hasDatabase = Boolean(supabaseUrl && supabaseServiceKey)

if (!hasDatabase) {
  console.warn(
    '[server] Supabase environment variables are not fully configured.',
    missingDatabaseEnvVars.length
      ? `Missing: ${missingDatabaseEnvVars.join(', ')}.`
      : 'Database client will not be initialized.',
    'DB-backed persistence and admin routes will be disabled.',
  )
}

export const db = hasDatabase
  ? createClient(supabaseUrl as string, supabaseServiceKey as string, {
      auth: { persistSession: false },
    })
  : null
