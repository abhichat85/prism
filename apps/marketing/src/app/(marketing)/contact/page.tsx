import type { Metadata } from 'next';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with the PRISM team.',
};

export default function ContactPage() {
  return (
    <section className="px-10 py-20 max-w-3xl mx-auto">
      <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
        Contact
      </div>
      <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-6 leading-[1.05]">
        Tell us what <span className="accent">you're building.</span>
      </h1>
      <p className="text-[16px] text-text-2 mb-10 leading-relaxed max-w-xl">
        We respond within one business day. For pricing questions, sales calls,
        or partnership inquiries, drop us a line.
      </p>
      <ContactForm />
    </section>
  );
}
