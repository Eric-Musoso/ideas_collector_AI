import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://uwwxolysfxxztzmxyytm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3d3hvbHlzZnh4enR6bXh5eXRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3MjU3MTQsImV4cCI6MjA4MzMwMTcxNH0.YcBWKDLUXYMJECjqdkE_rC0XUPAEoAjhMs60KOQRVk4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const decrementCredits = async (userId: string) => {
  // 1. Fetch current profile data
  const { data: profile, error: fetchError } = await supabase
    .from('profiles')
    .select('credits_balance, credits_used')
    .eq('id', userId)
    .single();

  if (fetchError || !profile) throw new Error("Could not fetch user profile");

  if (profile.credits_balance < 1) {
    throw new Error("Insufficient credits");
  }

  // 2. Calculate new values
  const newBalance = profile.credits_balance - 1;
  const newUsed = (profile.credits_used || 0) + 1;

  // 3. Update database
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ 
      credits_balance: newBalance,
      credits_used: newUsed
    })
    .eq('id', userId);

  if (updateError) throw new Error("Failed to update credits");
  
  return newBalance;
};
