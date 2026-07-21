import { Mail, MapPin } from "lucide-react";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-700">
        <Mail size={12} /> Contact
      </span>
      <h1 className="mt-3 font-display text-4xl font-semibold text-foreground">Get in touch</h1>
      <p className="mt-4 text-lg leading-relaxed text-granite-700">
        Questions, corrections, or ideas for the board — we&rsquo;d love to hear them.
      </p>

      <div className="mt-8 space-y-4 rounded-2xl border border-ink-800/10 bg-white/60 p-6">
        <div className="flex items-start gap-3">
          <Mail className="mt-0.5 text-ink-600" size={18} />
          <div>
            <p className="text-sm font-semibold text-granite-800">Email</p>
            <a href="mailto:hello@missoula.events" className="text-sm text-ink-700 hover:underline">
              hello@missoula.events
            </a>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 text-ink-600" size={18} />
          <div>
            <p className="text-sm font-semibold text-granite-800">Based in</p>
            <p className="text-sm text-granite-600">Missoula, Montana</p>
          </div>
        </div>
      </div>

      <p className="mt-8 text-sm text-granite-500">
        For fastest results on a specific listing, include the event name and date so we
        can find it quickly.
      </p>
    </div>
  );
}
