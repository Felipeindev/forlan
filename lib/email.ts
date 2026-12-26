import "server-only";
import { config } from "./config";
import type { Contact } from "./validation";

async function send(mail: object, idempotencyKey: string) {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config().resendKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({ from: config().from, ...mail }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Resend falhou", res.status, idempotencyKey);
    return res.ok;
  } catch (e) {
    console.error("Resend indisponível", idempotencyKey, (e as Error).name);
    return false;
  }
}

export const sendConfirmation = (c: Contact, id: string) =>
  send({
    to: [c.email],
    reply_to: config().admin,
    subject: "Recebemos sua solicitação — Forlan",
    text: `Olá, ${c.name}!\n\nRecebemos sua mensagem e agradecemos pelo interesse na Forlan.\n\nSua solicitação foi registrada com sucesso. Nossa equipe analisará as informações e retornará assim que possível.\n\nForlan — Soluções Digitais.`,
  }, `confirm-${id}`);

export const sendNotification = (c: Contact, id: string) =>
  send({
    to: [config().admin],
    reply_to: c.email,
    subject: `Novo contato: ${c.name} (${c.service})`,
    text: `Nome: ${c.name}\nE-mail: ${c.email}\nNegócio: ${c.company}\nServiço: ${c.service}\n\nMensagem:\n${c.message}\n\nID: ${id}`,
  }, `notify-${id}`);
