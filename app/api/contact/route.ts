import { allowedOrigins } from "@/lib/config";
import { validate } from "@/lib/validation";
import { handleContact } from "@/lib/contact";

function cors(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  const ok = !!origin && (allowedOrigins().includes(origin) || origin.replace(/^https?:\/\//, "") === host);
  const headers: Record<string, string> = ok
    ? { "Access-Control-Allow-Origin": origin!, "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" }
    : {};
  return { ok, headers };
}

export function OPTIONS(req: Request) {
  const { ok, headers } = cors(req);
  return new Response(null, { status: ok ? 204 : 403, headers });
}

export async function POST(req: Request) {
  const { ok, headers } = cors(req);
  const reply = (status: number, body: object) => Response.json(body, { status, headers });
  if (!ok) return reply(403, { ok: false, message: "Origem não autorizada." });

  const raw = await req.text();
  if (raw.length > 10_000) return reply(413, { ok: false, message: "Mensagem grande demais." });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
    if (!body || typeof body !== "object") throw new Error();
  } catch {
    return reply(400, { ok: false, message: "Dados inválidos." });
  }
  // campo-isca: pessoas não o veem, robôs costumam preencher
  if (body.website) return reply(400, { ok: false, message: "Não foi possível enviar." });

  const v = validate(body);
  if (!v.ok) return reply(422, { ok: false, message: "Revise os campos.", errors: v.errors });

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconhecido";
    const result = await handleContact(v.data, ip);
    if (result.limited)
      return reply(429, { ok: false, message: "Muitos envios. Tente novamente em uma hora." });
    return reply(200, {
      ok: true, emailSent: result.emailSent,
      message: result.emailSent
        ? "Solicitação registrada. Enviamos uma confirmação para o seu e-mail."
        : "Solicitação registrada, mas não conseguimos enviar o e-mail de confirmação.",
    });
  } catch (e) {
    console.error("Contato não processado:", (e as Error).message);
    return reply(503, { ok: false, message: "Não foi possível registrar agora. Tente novamente em instantes." });
  }
}
