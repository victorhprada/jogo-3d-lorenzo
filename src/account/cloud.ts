// The Supabase project of the accounts. Its tables and rules are in supabase/migrations.
import { createClient } from '@supabase/supabase-js';
import type { Store } from './sync.ts';

export function connect(url: string, key: string) {
  // implicit: the link of the e-mail also works when it is opened on another device.
  const client = createClient(url, key, { auth: { flowType: 'implicit', storageKey: 'carcara-conta' } });
  const store = (user: string): Store => ({
    async get() {
      const { data, error } = await client.from('saves').select('data, revision').eq('user_id', user).retry(false).maybeSingle();
      if (error) throw error;
      return data;
    },
    async put(data, was) {
      if (was === null) {
        const { error } = await client.from('saves').insert({ user_id: user, data });
        if (error && error.code !== '23505') throw error; // 23505: another device created it first
        return !error;
      }
      const { data: rows, error } = await client.from('saves').update({ data, revision: was + 1, updated_at: new Date().toISOString() }).eq('user_id', user).eq('revision', was).select('revision');
      if (error) throw error;
      return rows.length === 1;
    },
  });
  return { auth: client.auth, store, erase: async () => { const { error } = await client.rpc('delete_account'); if (error) throw error; } };
}
export type Cloud = ReturnType<typeof connect>;
