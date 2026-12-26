import "server-only";

function req(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Variável ausente: ${name}`);
  return v;
}
export const config = () => ({
  resendKey: req("RESEND_API_KEY"),
  from: req("EMAIL_FROM"),
  admin: req("ADMIN_EMAIL"),
  supabaseUrl: req("SUPABASE_URL"),
  supabaseKey: req("SUPABASE_SECRET_KEY"),
  hashSecret: req("HASH_SECRET"),
});
export const allowedOrigins = () =>
  (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);
