export const SERVICES = ["Site ou landing page", "Sistema web", "Automação", "Outro"] as const;

export type Contact = {
  name: string; email: string; company: string; service: string; message: string;
};

export function validate(body: Record<string, unknown>) {
  const s = (k: string) => (typeof body[k] === "string" ? (body[k] as string).trim() : "");
  const line = (k: string) => s(k).replace(/\s+/g, " ");
  const data: Contact = {
    name: line("name"), email: s("email").toLowerCase(), company: line("company"),
    service: s("service"), message: s("message"),
  };
  const errors: Partial<Record<keyof Contact | "consent", string>> = {};
  if (data.name.length < 2 || data.name.length > 80 || /https?:|www\./i.test(data.name))
    errors.name = "Informe seu nome (2 a 80 caracteres, sem links).";
  if (data.email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(data.email))
    errors.email = "Informe um e-mail válido.";
  if (data.company.length < 2 || data.company.length > 120)
    errors.company = "Informe a empresa ou negócio (2 a 120 caracteres).";
  if (!(SERVICES as readonly string[]).includes(data.service))
    errors.service = "Escolha um serviço.";
  if (data.message.length < 10 || data.message.length > 3000)
    errors.message = "Descreva a necessidade (10 a 3000 caracteres).";
  if (body.consent !== true) errors.consent = "É preciso aceitar a política de privacidade.";
  return { data, errors, ok: Object.keys(errors).length === 0 };
}
