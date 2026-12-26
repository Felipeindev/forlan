# Forlan Auto-Response

Formulário → `POST /api/contact` → validação e antispam → Supabase → Resend (visitante e responsável).

- Interface: `app/`, `components/` · API: `app/api/contact/route.ts` · Regras: `lib/contact.ts`
- E-mail: `lib/email.ts` · Banco: `lib/store.ts`, `supabase/schema.sql` · Configuração: `lib/config.ts`, `.env.example`

## Rodar (Node 22 ou mais recente)
    npm install
    cp .env.example .env.local   # preencha
    npm test && npm run dev      # http://localhost:3000

## Supabase
1. Crie um projeto e rode `supabase/schema.sql` no SQL Editor.
2. Copie a Project URL para `SUPABASE_URL` e uma *secret key* (Settings > API Keys) para `SUPABASE_SECRET_KEY`.
3. Acompanhe os contatos no Table Editor, pela coluna `status`. `notification_sent = false` indica aviso que não saiu.

## Resend
1. Crie uma API key e coloque em `RESEND_API_KEY`.
2. Em Domains, adicione um domínio seu e configure os registros DNS indicados. Use-o em `EMAIL_FROM`.
3. Sem domínio verificado, `onboarding@resend.dev` só envia para o e-mail da sua própria conta: **visitantes não recebem a confirmação**. Os domínios `lovable.app` e `vercel.app` não servem.

## Publicar na Vercel (somente quando você decidir)
1. Envie o projeto a um repositório no GitHub e importe-o na Vercel.
2. Cadastre as variáveis do `.env.example` em Settings > Environment Variables.
3. Faça o deploy. Opcional: crie no Vercel Firewall um limite de requisições para `/api/contact`.

## Integrar ao Lovable
1. Confira se `ALLOWED_ORIGINS` contém a origem exata do portfólio (sem barra final; inclua domínio próprio e URL de preview, separados por vírgula). Refaça o deploy após alterar.
2. Peça ao Lovable: "Na seção Contato, crie um formulário com os campos abaixo, no estilo do site, que envie para esta API." Cole o código:

```ts
const res = await fetch("https://SEU-PROJETO.vercel.app/api/contact", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name, email, company, message,
    service,          // "Site ou landing page" | "Sistema web" | "Automação" | "Outro"
    consent,          // boolean de um checkbox obrigatório, com link para /privacidade desta API
    website: honeypot // input oculto, vazio
  }),
});
const json = await res.json(); // mostre json.message; erros por campo em json.errors
```
Nenhuma chave vai para o Lovable. Alternativa sem código: um botão com link para a página publicada.

## Testar o fluxo
`npm test` cobre sucesso, duplicado, falha de e-mail e de banco, spam e limites, com serviços simulados.
Depois de configurar as chaves, teste de verdade: envie o formulário, confira os dois e-mails (e o spam) e a linha no Supabase.
"Enviado" significa aceito pelo Resend; a entrega aparece no painel dele.

## Limites
- O limite é de 5 envios por IP e 3 por e-mail por hora; envios simultâneos podem passar um pouco disso. Se houver abuso, adicione Cloudflare Turnstile.
- Não há reenvio automático: o e-mail pendente só é tentado de novo se o mesmo pedido for reenviado no mesmo dia (UTC).
- A retenção de 12 meses é manual (SQL no fim do schema).
- Revise o texto de privacidade antes de publicar.
