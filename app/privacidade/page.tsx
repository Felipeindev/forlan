export default function Privacidade() {
  const contato = process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "forlansteam12@gmail.com";
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-6 py-20 leading-relaxed">
      <h1 className="text-4xl">Política de privacidade</h1>
      <p>A Forlan (Felipe Forlan) coleta nome, e-mail, negócio, serviço de interesse e sua mensagem somente para responder à sua solicitação, com base no seu consentimento.</p>
      <p>Para limitar abusos, guardamos um código derivado do endereço IP, e não o IP em si.</p>
      <p>Os dados são processados por Vercel (hospedagem), Supabase (armazenamento) e Resend (e-mail), que podem operar fora do Brasil. Não vendemos dados.</p>
      <p>Os registros são mantidos por até 12 meses. Para acessar, corrigir ou excluir seus dados, ou retirar o consentimento, escreva para {contato}.</p>
    </main>
  );
}
