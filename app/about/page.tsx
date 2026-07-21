import { Mountain, TreePine, Waves } from "lucide-react";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-700">
        <Mountain size={12} /> About
      </span>
      <h1 className="mt-3 font-display text-4xl font-semibold text-foreground">
        A trailhead for everything happening here
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-granite-700">
        Missoula.events is an independent, community-run calendar for the Garden City —
        five valleys, one river, and a stubbornly full events calendar. We built it
        because keeping track of every show, market, meeting, and trail run in town
        shouldn&rsquo;t require five different apps and a group text.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink-800/10 bg-ink-100/40 p-5">
          <TreePine className="text-ink-600" size={22} />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink-900">
            Local, by default
          </h2>
          <p className="mt-1.5 text-sm text-granite-600">
            Every listing is tied to a real Missoula venue, organizer, or neighborhood —
            no spam, no out-of-town noise.
          </p>
        </div>
        <div className="rounded-2xl border border-ink-800/10 bg-ink-100/40 p-5">
          <Waves className="text-river-600" size={22} />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink-900">
            Always flowing
          </h2>
          <p className="mt-1.5 text-sm text-granite-600">
            The calendar updates continuously, and anyone can add an event in under a
            minute — no account required.
          </p>
        </div>
        <div className="rounded-2xl border border-ink-800/10 bg-ink-100/40 p-5">
          <Mountain className="text-sunset-500" size={22} />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink-900">
            Built for browsing
          </h2>
          <p className="mt-1.5 text-sm text-granite-600">
            Filter by category, search by keyword, or scroll the calendar view — however
            you like to plan a week.
          </p>
        </div>
      </div>

      <div className="mt-12 space-y-4 text-granite-700">
        <h2 className="font-display text-2xl font-semibold text-foreground">
          Where the data comes from
        </h2>
        <p className="leading-relaxed">
          Our initial catalog of events was gathered from Missoula&rsquo;s long-running
          community events board so we didn&rsquo;t launch to an empty calendar. From
          here on, the board grows with direct community submissions — if you host,
          organize, or just know about something happening in town, you can add it
          yourself from the{" "}
          <a href="/submit" className="font-medium text-ink-700 underline underline-offset-2">
            Submit an Event
          </a>{" "}
          page.
        </p>
        <p className="leading-relaxed">
          Spot something out of date or incorrect? Let us know from the{" "}
          <a href="/contact" className="font-medium text-ink-700 underline underline-offset-2">
            Contact
          </a>{" "}
          page and we&rsquo;ll sort it out.
        </p>
      </div>
    </div>
  );
}
