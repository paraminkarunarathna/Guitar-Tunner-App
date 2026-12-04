import React from "react";
import Link from "next/link";
import { ArrowLeft, Mail, MessageSquare } from "lucide-react";

export const metadata = {
  title: "Contact Us",
  description:
    "Contact the GuitarTunePro team: report a tuner or chord bug, suggest a tuning or tool, ask about accuracy, or get in touch about partnerships. We read every message.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact GuitarTunePro",
    description: "Contact the GuitarTunePro team: report a tuner or chord bug, suggest a tuning or tool, ask about accuracy, or get in touch about partnerships. We read every message.",
    url: "https://www.guitartunepro.com/contact",
    mainEntity: {
      "@type": "Organization",
      name: "GuitarTunePro",
      email: "manushad.official@gmail.com",
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans selection:bg-brass/30">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-6 py-12 md:py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-brass hover:text-brass-hover transition-colors mb-8 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Tuner
        </Link>

        <h1 className="text-4xl md:text-5xl font-bold text-ink mb-6">
          Contact Us
        </h1>

        <div className="space-y-6 text-lg leading-relaxed mb-12">
          <p>
            We love hearing from our users! Whether you have a question about
            how to use the tuner, found a bug, or have a suggestion for a new
            feature, our team is ready to help.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Email Card */}
          <div className="p-8 rounded-2xl bg-surface/50 border border-line flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-brass/10 flex items-center justify-center mb-6">
              <Mail className="w-7 h-7 text-brass" />
            </div>
            <h2 className="text-xl font-semibold text-ink mb-3">
              Email Support
            </h2>
            <p className="text-ink-muted mb-6 text-sm">
              For general inquiries, bug reports, and partnership opportunities,
              send us an email. We typically respond within 24-48 hours.
            </p>
            <a
              href="mailto:manushad.official@gmail.com"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-surface-raised text-ink hover:bg-surface-raised transition-colors text-sm font-medium w-full"
            >
              manushad.official@gmail.com
            </a>
          </div>

          {/* Feedback Card */}
          <div className="p-8 rounded-2xl bg-surface/50 border border-line flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-in-tune/10 flex items-center justify-center mb-6">
              <MessageSquare className="w-7 h-7 text-in-tune" />
            </div>
            <h2 className="text-xl font-semibold text-ink mb-3">Feedback</h2>
            <p className="text-ink-muted mb-6 text-sm">
              Missing a specific tuning mode? Is the pitch detection acting
              weird for your instrument? Let us know so we can improve the app.
            </p>
            <a
              href="mailto:manushad.official@gmail.com"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-in-tune/20 text-in-tune hover:bg-in-tune/30 transition-colors text-sm font-medium w-full"
            >
              Send Feedback
            </a>
          </div>
        </div>

        <section className="mt-14" aria-labelledby="quick-fixes">
          <h2 id="quick-fixes" className="text-2xl font-bold text-ink mb-4">
            Quick Fixes Before You Write
          </h2>
          <p className="text-ink-muted leading-relaxed mb-6">
            Most messages we get are about the microphone. These answers solve the majority of them in under a minute.
          </p>
          <div className="space-y-5 text-ink-muted leading-relaxed">
            <div>
              <h3 className="font-semibold text-ink">The tuner shows nothing</h3>
              <p>
                Check that the browser has permission to use the microphone — look for a microphone or lock icon in the address
                bar — and that no other app (a video call, a recorder) is holding it. On iPhone and iPad, Safari must be allowed
                microphone access in Settings. Then reload the page and press Start again.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-ink">The reading jumps around</h3>
              <p>
                Play one string at a time and let it ring rather than picking hard; the first fraction of a second of a pluck
                is always sharp. Background noise, fans and nearby speakers also confuse any tuner. Laptop microphones near a
                fan are the worst case — hold the guitar closer.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-ink">Which browsers work?</h3>
              <p>
                Recent versions of Chrome, Safari, Edge and Firefox on desktop, Android and iOS. Everything runs in the
                browser; there is nothing to install. How we test accuracy is documented on the{" "}
                <Link href="/accuracy" className="text-brass hover:text-brass-hover">accuracy page</Link>.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-ink">Is my audio recorded?</h3>
              <p>
                No. Sound from the microphone is analysed on your device and never uploaded or stored. The details are in our{" "}
                <Link href="/privacy-policy" className="text-brass hover:text-brass-hover">privacy policy</Link>.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-12" aria-labelledby="bug-report">
          <h2 id="bug-report" className="text-2xl font-bold text-ink mb-4">
            Reporting a Bug or a Wrong Chord
          </h2>
          <p className="text-ink-muted leading-relaxed mb-3">So we can reproduce it quickly, please include:</p>
          <ul className="list-disc space-y-1.5 pl-5 text-ink-muted">
            <li>the page address (copy it from the address bar);</li>
            <li>your device and browser, for example &quot;iPhone 15, Safari&quot; or &quot;Windows laptop, Chrome&quot;;</li>
            <li>what you expected and what happened instead — for a tuner, the note and the reading you saw;</li>
            <li>for a chord, scale or song chart, which shape or chord you think is wrong and why.</li>
          </ul>
          <p className="mt-4 text-ink-muted leading-relaxed">
            Every chord shape on the site is checked automatically against chord theory before it is published, so a report
            of a wrong chord gets looked at carefully — it usually means a better voicing exists, and we add it. Suggestions
            for new tunings, instruments and tools are just as welcome.
          </p>
        </section>
      </div>
    </div>
  );
}
