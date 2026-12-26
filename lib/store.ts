import "server-only";
import { config } from "./config";

export type Row = { id: string; confirmation_sent: boolean; notification_sent: boolean };

async function db(path: string, init: RequestInit = {}) {
  const { supabaseUrl, supabaseKey } = config();
  const headers: Record<string, string> = {
    apikey: supabaseKey, "Content-Type": "application/json", Prefer: "return=representation",
  };
  // chaves legadas (JWT service_role) também exigem Authorization
  if (supabaseKey.startsWith("eyJ")) headers.Authorization = `Bearer ${supabaseKey}`;
  return fetch(`${supabaseUrl}/rest/v1/contacts${path}`, {
    ...init, headers, cache: "no-store", signal: AbortSignal.timeout(8000),
  });
}
async function rows<T>(res: Response): Promise<T[]> {
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return res.json();
}

export async function findByKey(key: string) {
  return (await rows<Row>(await db(`?dedupe_key=eq.${key}&select=id,confirmation_sent,notification_sent`)))[0];
}
export async function recentCount(column: "ip_hash" | "email", value: string) {
  const since = new Date(Date.now() - 3600_000).toISOString();
  const q = `?${column}=eq.${encodeURIComponent(value)}&created_at=gte.${since}&select=id&limit=10`;
  return (await rows(await db(q))).length;
}
export async function insert(record: object, key: string): Promise<Row> {
  const res = await db("", { method: "POST", body: JSON.stringify(record) });
  if (res.status === 409) {
    const existing = await findByKey(key);
    if (existing) return existing;
  }
  return (await rows<Row>(res))[0];
}
export async function update(id: string, patch: object) {
  await rows(await db(`?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(patch) }));
}
