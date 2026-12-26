import "server-only";
import { createHmac } from "node:crypto";
import { config } from "./config";
import * as store from "./store";
import { sendConfirmation, sendNotification } from "./email";
import type { Contact } from "./validation";

export async function handleContact(c: Contact, ip: string) {
  const hash = (v: string) => createHmac("sha256", config().hashSecret).update(v).digest("hex");
  const day = new Date().toISOString().slice(0, 10);
  const dedupe_key = hash(JSON.stringify([c.email, c.service, c.message, day]));
  let row = await store.findByKey(dedupe_key);

  if (!row) {
    const ip_hash = hash(ip);
    const [byIp, byEmail] = await Promise.all([
      store.recentCount("ip_hash", ip_hash), store.recentCount("email", c.email),
    ]);
    if (byIp >= 5 || byEmail >= 3) return { limited: true as const };
    row = await store.insert(
      { ...c, ip_hash, dedupe_key, consent_at: new Date().toISOString() }, dedupe_key);
  }

  // reenvio do mesmo pedido só tenta o que ainda não saiu
  const [confirmation_sent, notification_sent] = await Promise.all([
    row.confirmation_sent || sendConfirmation(c, row.id),
    row.notification_sent || sendNotification(c, row.id),
  ]);
  // o contato já está salvo: falha ao marcar o status não vira erro para o visitante
  await store.update(row.id, { confirmation_sent, notification_sent })
    .catch(() => console.error("Status não atualizado", row.id));
  return { limited: false as const, emailSent: confirmation_sent };
}
