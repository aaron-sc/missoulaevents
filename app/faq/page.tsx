import { HelpCircle } from "lucide-react";

export const metadata = { title: "FAQ" };

const FAQS = [
  {
    q: "Is it free to list an event?",
    a: "Yes — submitting an event is completely free and takes about a minute. Head to the Submit an Event page and fill in the details.",
  },
  {
    q: "Do I need an account?",
    a: "No account needed. Submit the event with your details and it publishes right away.",
  },
  {
    q: "Can I edit or remove an event after submitting?",
    a: "Not yet through the site directly — reach out through the Contact page with a link to the event and we'll update or remove it for you.",
  },
  {
    q: "How are categories chosen?",
    a: "Every event fits into one of eight categories: Music, The Arts, Food & Bev, Sports & Rec, Education, Government, Business, or Special Events. Pick whichever fits best when you submit.",
  },
  {
    q: "What if my event repeats every week?",
    a: "Submit each occurrence as its own listing for now — a single date and time keeps the calendar accurate for people planning a specific day.",
  },
  {
    q: "Who runs this site?",
    a: "Missoula.events is an independent, community-maintained project — not affiliated with the City of Missoula or any single venue.",
  },
];

export default function FAQPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-700">
        <HelpCircle size={12} /> FAQ
      </span>
      <h1 className="mt-3 font-display text-4xl font-semibold text-foreground">
        Frequently asked questions
      </h1>

      <div className="mt-10 divide-y divide-ink-800/10 rounded-2xl border border-ink-800/10 bg-white/60">
        {FAQS.map((f) => (
          <details key={f.q} className="group p-5 open:bg-ink-50/50">
            <summary className="cursor-pointer list-none font-display text-lg font-semibold text-ink-900 marker:content-none">
              <span className="flex items-center justify-between gap-4">
                {f.q}
                <span className="text-ink-500 transition group-open:rotate-45">+</span>
              </span>
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-granite-600">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
