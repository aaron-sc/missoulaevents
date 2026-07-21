export type CategoryDef = {
  slug: string;
  name: string;
  blurb: string;
};

export const CATEGORIES: CategoryDef[] = [
  { slug: "music", name: "Music", blurb: "Shows, open mics & sets on the river" },
  { slug: "the-arts", name: "The Arts", blurb: "Galleries, theater & maker classes" },
  { slug: "food-bev", name: "Food & Bev", blurb: "Taprooms, markets & tasting nights" },
  { slug: "sports-rec", name: "Sports & Rec", blurb: "Trail runs, rivers & rec leagues" },
  { slug: "education", name: "Education", blurb: "Talks, workshops & story time" },
  { slug: "government", name: "Government", blurb: "Council meetings & public forums" },
  { slug: "business", name: "Business", blurb: "Networking & professional meetups" },
  { slug: "special-events", name: "Special Events", blurb: "Festivals & one-of-a-kind days" },
];

export function categoryName(slug: string | null | undefined): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? "Community";
}
