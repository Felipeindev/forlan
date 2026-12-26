"use client";
import { FormEvent, useState } from "react";
import { SERVICES } from "@/lib/validation";

const field = "mt-2 w-full border-b border-white/20 bg-transparent py-3 outline-none transition-colors focus:border-[#c9b896]";

export default function ContactForm({ endpoint = "/api/contact" }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    setBusy(true); setStatus(""); setErrors({});
    try {
      const data = Object.fromEntries(new FormData(form));
      const res = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, consent: data.consent === "on" }),
      });
      const json = await res.json();
      setStatus(json.message); setErrors(json.errors ?? {});
      if (json.ok) form.reset();
    } catch {
      setStatus("Sem conexão com o servidor. Tente novamente.");
    } finally { setBusy(false); }
  }
  const err = (k: string) => errors[k] && <span className="mt-1 block text-sm text-red-300">{errors[k]}</span>;
  const input = (name: string, label: string, type: string, max: number) => (
    <label className="block">{label}
      <input className={field} name={name} type={type} maxLength={max} required />{err(name)}
    </label>
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      {input("name", "Nome", "text", 80)}
      {input("email", "E-mail", "email", 254)}
      {input("company", "Empresa ou negócio", "text", 120)}
      <label className="block">Serviço de interesse
        <select className={field + " [&>option]:bg-[#0c0e12]"} name="service" required defaultValue="">
          <option value="" disabled>Selecione</option>
          {SERVICES.map((s) => <option key={s}>{s}</option>)}
        </select>{err("service")}
      </label>
      <label className="block">Do que você precisa?
        <textarea className={field} name="message" rows={4} minLength={10} maxLength={3000} required />{err("message")}
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
      <label className="flex gap-3 text-sm text-white/70">
        <input type="checkbox" name="consent" required />
        <span>Autorizo o uso destes dados para responder à minha solicitação, conforme a{" "}
          <a href="/privacidade" target="_blank" className="underline">política de privacidade</a>.</span>
      </label>{err("consent")}
      <button disabled={busy} className="w-full bg-[#ece8e1] py-4 text-[#0c0e12] transition-opacity hover:opacity-85 disabled:opacity-50">
        {busy ? "Enviando…" : "Enviar solicitação"}
      </button>
      <p role="status" aria-live="polite">{status}</p>
    </form>
  );
}
