import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

let db: any[], mails: any[], resendOk: boolean, dbOk: boolean;
beforeEach(() => {
  db = []; mails = []; resendOk = true; dbOk = true;
  for (const k of ["RESEND_API_KEY", "EMAIL_FROM", "SUPABASE_SECRET_KEY", "HASH_SECRET"]) process.env[k] = "teste";
  process.env.ADMIN_EMAIL = "admin@example.com";
  process.env.SUPABASE_URL = "https://db.test";
  process.env.ALLOWED_ORIGINS = "https://site.test";
  vi.stubGlobal("fetch", async (url: string, init: any = {}) => {
    const body = init.body && JSON.parse(init.body);
    if (url.includes("resend")) { mails.push(body); return new Response("{}", { status: resendOk ? 200 : 500 }); }
    if (!dbOk) return new Response("", { status: 500 });
    const q = new URL(url).searchParams;
    const match = db.filter((r) => [...q].every(([k, v]) => !v.startsWith("eq.") || r[k] === v.slice(3)));
    if (init.method === "POST") {
      const row = { id: String(db.length + 1), confirmation_sent: false, notification_sent: false, ...body };
      db.push(row); return Response.json([row]);
    }
    if (init.method === "PATCH") match.forEach((r) => Object.assign(r, body));
    return Response.json(match);
  });
});
const valid = { name: "Ana", email: "ana@example.com", company: "Loja", service: "Sistema web", message: "Preciso de um sistema.", consent: true };
const post = async (body: object, origin = "https://site.test") => {
  const res = await POST(new Request("https://api.test/api/contact", { method: "POST", headers: { origin, host: "api.test" }, body: JSON.stringify(body) }));
  return { status: res.status, ...(await res.json()) };
};

test("fluxo completo: grava e envia os dois e-mails", async () => {
  expect(await post(valid)).toMatchObject({ status: 200, emailSent: true });
  expect(db).toHaveLength(1);
  expect(mails.map((m) => m.to[0]).sort()).toEqual(["admin@example.com", "ana@example.com"]);
});
test("duplicado não grava nem reenvia", async () => {
  await post(valid); await post(valid);
  expect([db.length, mails.length]).toEqual([1, 2]);
});
test("falha do Resend é informada e o reenvio recupera", async () => {
  resendOk = false;
  expect(await post(valid)).toMatchObject({ ok: true, emailSent: false });
  resendOk = true;
  expect(await post(valid)).toMatchObject({ emailSent: true });
  expect(db).toHaveLength(1);
});
test("falha do banco não envia e-mail", async () => {
  dbOk = false;
  expect((await post(valid)).status).toBe(503);
  expect(mails).toHaveLength(0);
});
test("rejeita inválido, robô e origem estranha", async () => {
  expect((await post({ ...valid, consent: false })).status).toBe(422);
  expect((await post({ ...valid, website: "x" })).status).toBe(400);
  expect((await post(valid, "https://mal.test")).status).toBe(403);
  expect(db).toHaveLength(0);
});
test("limita envios por e-mail", async () => {
  for (let i = 0; i < 3; i++) await post({ ...valid, message: `Pedido número ${i}` });
  expect((await post({ ...valid, message: "Pedido número quatro" })).status).toBe(429);
});
