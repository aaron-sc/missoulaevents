import { z } from "zod";

export const submitEventSchema = z.object({
  title: z.string().trim().min(3, "Give your event a title").max(140),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  startDate: z.string().trim().refine((v) => !Number.isNaN(Date.parse(v)), "Pick a valid date"),
  startTime: z.string().trim().max(20).optional().or(z.literal("")),
  allDay: z.boolean().optional(),
  categorySlug: z.string().trim().min(1, "Choose a category"),
  venueName: z.string().trim().min(2, "Where is it happening?").max(140),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  websiteUrl: z.string().trim().url("Must be a full URL, e.g. https://…").optional().or(z.literal("")),
  ticketUrl: z.string().trim().url("Must be a full URL, e.g. https://…").optional().or(z.literal("")),
  imageUrl: z.string().trim().url("Must be a full URL, e.g. https://…").optional().or(z.literal("")),
  submitterName: z.string().trim().max(140).optional().or(z.literal("")),
  submitterEmail: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
});

export type SubmitEventInput = z.infer<typeof submitEventSchema>;
