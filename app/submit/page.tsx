import SubmitForm from "@/components/SubmitForm";
import { Leaf } from "lucide-react";

export const metadata = { title: "Submit an Event" };

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-700">
        <Leaf size={12} /> Community Submission
      </span>
      <h1 className="mt-3 font-display text-3xl font-semibold text-foreground">
        Add your event to the board
      </h1>
      <p className="mt-2 text-granite-500">
        Free, local, and public. Fill in the trail markers below — your event goes live
        immediately.
      </p>
      <div className="animate-fade-in-up mt-8 rounded-2xl border border-ink-800/10 bg-white/60 p-6 shadow-sm shadow-ink-900/5 sm:p-8">
        <SubmitForm />
      </div>
    </div>
  );
}
