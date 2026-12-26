import ContactForm from "@/components/ContactForm";

export default function Page() {
  return (
    <main className="mx-auto grid max-w-5xl gap-12 px-6 py-16 md:grid-cols-2 md:py-28">
      <header>
        <h1 className="text-4xl leading-tight md:text-6xl">Tire sua ideia do papel.</h1>
        <p className="mt-6 max-w-sm text-white/70">Conte o que você precisa. A Forlan analisa sua solicitação e retorna por e-mail.</p>
      </header>
      <ContactForm />
    </main>
  );
}
