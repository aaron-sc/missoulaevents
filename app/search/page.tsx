import SearchBar from "@/components/SearchBar";
import AgeGroupFilter from "@/components/AgeGroupFilter";
import EventFeed from "@/components/EventFeed";
import { getAgeGroups, getUpcomingEvents } from "@/lib/queries";

export const metadata = { title: "Search Events" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; age?: string }>;
}) {
  const { q = "", page: pageParam, age } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const [{ events, total, pageCount }, ageGroups] = await Promise.all([
    getUpcomingEvents({
      page,
      query: q || undefined,
      ageGroup: age,
      from: q ? new Date(0) : undefined,
    }),
    getAgeGroups(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-foreground">Search Events</h1>
      <p className="mt-1 text-granite-500">
        Search across every event, venue, and description on the board.
      </p>
      <div className="mt-6 max-w-xl">
        <SearchBar initialQuery={q} />
      </div>
      <div className="mt-4">
        <AgeGroupFilter groups={ageGroups} activeAge={age} basePath="/search" extraParams={{ q }} />
      </div>
      <div className="mt-8">
        {q ? (
          <EventFeed
            events={events}
            page={page}
            pageCount={pageCount}
            total={total}
            basePath="/search"
            searchParams={{ q, age }}
          />
        ) : (
          <p className="text-granite-500">Start typing above to find events.</p>
        )}
      </div>
    </div>
  );
}
