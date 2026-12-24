import { isDevBypassActive } from '@/engine/dev-bypass';
import { createServerClient } from '@/supabase/server/serverClient';
import { safeGetUser } from '@/supabase/client/safeGetUser';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import PrivacyPanel from '@/components/panels/dream.panel.PrivacyPanel';

export const metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy',
};

export default async function PrivacyPage( ){
  await connection();
  const supabase = await createServerClient();
  let user = null;
  try {
    user = await safeGetUser(supabase);
  } catch {  }
  if (!user && !isDevBypassActive()) redirect('/login');

  return <PrivacyPanel />;
}
