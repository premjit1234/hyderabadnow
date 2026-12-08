import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getFeaturedMicrositePages } from "@/db/queries";
import { propertyTypeLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Featured Projects | HyderabadNow",
  description:
    "A curated selection of new-launch villa and apartment communities around Hyderabad, with full brochures, floor plans, and specifications for each.",
};

export default async function FeaturedProjectsPage() {
  const pages = await getFeaturedMicrositePages();

  return (
    <main className="mx-auto max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-stone-900">Featured projects</h1>
      <p className="mt-1 mb-6 text-stone-500">
        A closer look at new-launch communities around Hyderabad — floor plans, specifications, and full brochures
        for each.
      </p>

      {pages.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-stone-500">
          No featured projects published yet — check back soon.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <Link
              key={p.id}
              href={`/${p.slug}`}
              className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition hover:shadow-md"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                {p.imageUrl ? (
                  <Image
                    src={p.imageUrl}
                    alt={p.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-stone-400">{p.name}</div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-bold text-stone-900">{p.name}</p>
                  <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
                    {propertyTypeLabel(p.propertyType)}
                  </span>
                </div>
                {p.tagline && <p className="text-sm font-medium text-indigo-700">{p.tagline}</p>}
                <p className="text-sm text-stone-500">
                  {p.locality}, {p.city}
                </p>
                {p.bhkOptions && <p className="mt-1 text-xs text-stone-400">{p.bhkOptions}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
