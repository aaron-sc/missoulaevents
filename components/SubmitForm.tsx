"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CATEGORIES } from "@/lib/categories";
import { Loader2, PartyPopper } from "lucide-react";

type FieldErrors = Record<string, string[] | undefined>;

const initialState = {
  title: "",
  description: "",
  startDate: "",
  startTime: "",
  allDay: false,
  categorySlug: "",
  venueName: "",
  address: "",
  websiteUrl: "",
  ticketUrl: "",
  imageUrl: "",
  submitterName: "",
  submitterEmail: "",
};

export default function SubmitForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function update<K extends keyof typeof initialState>(key: K, value: (typeof initialState)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError(null);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrors(json.issues ?? {});
        setFormError(json.error ?? "Something went wrong. Please try again.");
        return;
      }
      setSuccess(json.slug);
      setTimeout(() => router.push(`/events/${json.slug}`), 1200);
    } catch {
      setFormError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-3 rounded-2xl border border-ink-700/20 bg-ink-100/50 px-6 py-16 text-center"
      >
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
        >
          <PartyPopper className="text-sunset-500" size={32} />
        </motion.div>
        <p className="font-display text-xl text-ink-900">Your event is live!</p>
        <p className="text-sm text-granite-500">Taking you there now…</p>
      </motion.div>
    );
  }

  const fieldClass =
    "w-full rounded-xl border border-ink-800/15 bg-white/80 px-3.5 py-2.5 text-sm text-granite-900 outline-none placeholder:text-granite-400 focus:border-ink-600 focus:ring-2 focus:ring-ink-300";
  const labelClass = "mb-1.5 block text-sm font-semibold text-granite-800";
  const errClass = "mt-1 text-xs font-medium text-sunset-600";

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {formError && (
        <div className="rounded-xl border border-sunset-500/30 bg-sunset-500/10 px-4 py-3 text-sm text-sunset-600">
          {formError}
        </div>
      )}

      <div>
        <label className={labelClass}>Event title *</label>
        <input
          className={fieldClass}
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="Riverside Yoga at Caras Park"
          required
        />
        {errors.title && <p className={errClass}>{errors.title[0]}</p>}
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="What should folks know before they show up?"
        />
        {errors.description && <p className={errClass}>{errors.description[0]}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Date *</label>
          <input
            type="date"
            className={fieldClass}
            value={form.startDate}
            onChange={(e) => update("startDate", e.target.value)}
            required
          />
          {errors.startDate && <p className={errClass}>{errors.startDate[0]}</p>}
        </div>
        <div>
          <label className={labelClass}>Time</label>
          <input
            type="text"
            className={fieldClass}
            value={form.startTime}
            onChange={(e) => update("startTime", e.target.value)}
            placeholder="6:00 PM"
            disabled={form.allDay}
          />
        </div>
        <div className="flex items-end pb-2.5">
          <label className="inline-flex items-center gap-2 text-sm text-granite-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-ink-800/30 text-ink-700 focus:ring-ink-400"
              checked={form.allDay}
              onChange={(e) => update("allDay", e.target.checked)}
            />
            All day
          </label>
        </div>
      </div>

      <div>
        <label className={labelClass}>Category *</label>
        <select
          className={fieldClass}
          value={form.categorySlug}
          onChange={(e) => update("categorySlug", e.target.value)}
          required
        >
          <option value="">Choose a category…</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.categorySlug && <p className={errClass}>{errors.categorySlug[0]}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Venue name *</label>
          <input
            className={fieldClass}
            value={form.venueName}
            onChange={(e) => update("venueName", e.target.value)}
            placeholder="Caras Park Pavilion"
            required
          />
          {errors.venueName && <p className={errClass}>{errors.venueName[0]}</p>}
        </div>
        <div>
          <label className={labelClass}>Address</label>
          <input
            className={fieldClass}
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            placeholder="123 Caras Park Dr, Missoula, MT"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Event website</label>
          <input
            className={fieldClass}
            value={form.websiteUrl}
            onChange={(e) => update("websiteUrl", e.target.value)}
            placeholder="https://…"
          />
          {errors.websiteUrl && <p className={errClass}>{errors.websiteUrl[0]}</p>}
        </div>
        <div>
          <label className={labelClass}>Ticket / registration link</label>
          <input
            className={fieldClass}
            value={form.ticketUrl}
            onChange={(e) => update("ticketUrl", e.target.value)}
            placeholder="https://…"
          />
          {errors.ticketUrl && <p className={errClass}>{errors.ticketUrl[0]}</p>}
        </div>
      </div>

      <div>
        <label className={labelClass}>Image URL</label>
        <input
          className={fieldClass}
          value={form.imageUrl}
          onChange={(e) => update("imageUrl", e.target.value)}
          placeholder="https://…"
        />
        {errors.imageUrl && <p className={errClass}>{errors.imageUrl[0]}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Your name</label>
          <input
            className={fieldClass}
            value={form.submitterName}
            onChange={(e) => update("submitterName", e.target.value)}
            placeholder="Optional"
          />
        </div>
        <div>
          <label className={labelClass}>Your email</label>
          <input
            className={fieldClass}
            value={form.submitterEmail}
            onChange={(e) => update("submitterEmail", e.target.value)}
            placeholder="Optional — for follow-up only"
          />
          {errors.submitterEmail && <p className={errClass}>{errors.submitterEmail[0]}</p>}
        </div>
      </div>

      <motion.button
        whileHover={submitting ? undefined : { scale: 1.03 }}
        whileTap={submitting ? undefined : { scale: 0.97 }}
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-sunset-500 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-sunset-600/30 transition-colors hover:bg-sunset-600 disabled:opacity-60 sm:w-auto"
      >
        {submitting && <Loader2 size={16} className="animate-spin" />}
        {submitting ? "Publishing…" : "Publish Event"}
      </motion.button>
    </form>
  );
}
