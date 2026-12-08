// One-off sample-data script for the independent "Pages" (microsite)
// framework — see schema.ts's micrositePages. Fully independent of the
// projects/listings tables, same as seed-subishi-breeze-microsite.ts. Creates
// the standalone hyderabadnow.in/subishi-serenity page. Safe to run against a
// live database — it only inserts, never wipes existing data. Run with:
//   npm run db:seed-subishi-serenity-microsite
//
// Source: a single PDF supplied by the user — "Serenity Brochure 2025 (1).pdf"
// (17-page brochure). Every fact below is transcribed directly from it. Where
// a figure isn't given (e.g. a per-villa power-backup capacity, or a
// construction-status/possession statement — the brochure is all renders and
// floor plans with no "ready to move" or possession-date language anywhere),
// it is left null/unset rather than estimated — same "never fabricate" rule
// as seed-subishi-breeze-microsite.ts.
//
// RERA note: unlike the Subishi Breeze brochure (which prints two
// conflicting RERA numbers), this brochure prints NO RERA number anywhere —
// not on the cover, back cover, or any interior page. reraNumber is
// therefore left null, and reraVerified is false as always (not
// independently checked against rera.telangana.gov.in).
//
// Also note: the separate Subishi Breeze brochure lists "Subishi Serenity
// Homes" as a nearby landmark "Less than 10 Min Away" from Breeze's own
// location (Mansanpalle/Maheshwaram, ORR Exit 15 corridor) — consistent with
// this brochure's own location page, which places Serenity at Toopra Khurd,
// near Maheshwaram. The two projects are real and distinct; no facts were
// carried over between the two seed scripts.
import { eq } from "drizzle-orm";
import { db, sqlite } from "./client";
import {
  micrositePages,
  micrositePageImages,
  micrositePageFloorPlans,
  micrositePageFloorPlanImages,
  micrositePageSpecifications,
  micrositePageNearbyPlaces,
} from "./schema";

const PAGE = {
  slug: "subishi-serenity",
  name: "Subishi Serenity",
  tagline: "Welcome to a Life Well Lived",
  developerName: "Subishi",
  developerUrl: "https://www.subishi.com",
  locality: "Toopra Khurd",
  city: "Hyderabad",
  propertyType: "villa" as const,
  // The brochure never states a construction status or possession date (it's
  // entirely architectural renders and dimensioned floor plans, no "ready to
  // move"/"under construction"/possession-year language anywhere) — this is
  // just the schema's own required default, not a transcribed fact.
  constructionStatus: "under_construction" as const,
  areaAcres: 53,
  totalUnits: 272,
  // Brochure gives a precise total-area figure for both villa configurations
  // (East Facing: 5,826 sft; West Facing: 5,893 sft) — used as min/max below.
  bhkOptions: "4 Bedroom Villas",
  reraNumber: null as string | null,
  description:
    "Subishi Serenity is a 53-acre gated villa community by Subishi at Toopra Khurd, near Maheshwaram, on Hyderabad's southern Outer Ring Road corridor close to ORR Exit 15 (Pedda Golconda) and Rajiv Gandhi International Airport. The development spans 272 villas on 500 sq yd plots, offered in East- and West-facing configurations of roughly 5,826–5,893 sq ft across ground, first and second floors, entered through a Neoclassical gateway arch. An on-site clubhouse houses a gymnasium, infinity swimming pool and a multipurpose auditorium/party hall with guest rooms, alongside outdoor courts for pickleball, tennis, basketball and cricket nets, a children's play area, indoor games and landscaped gardens throughout the layout.",
  brochureUrl: "/brochures/subishi-serenity.pdf",
  masterPlanImageUrl: "/projects/subishi-serenity/master-plan.jpg",
  locationMapImageUrl: "/projects/subishi-serenity/location-map.jpg",
  specificationsIntro:
    "Built on an R.C.C framed structure with quality brickwork in cement mortar, Neoclassical facades and curated tile and fitting brands throughout — every material at Subishi Serenity is drawn directly from the brochure's own specification sheet.",
  contactPhone: "+91 89199 38932",
  whatsappEnabled: false, // no WhatsApp icon/CTA anywhere on the brochure's contact page — just a phone number and email
  featured: true,
  published: true,
};

// Mapped onto lib/amenities.ts's fixed AMENITIES catalog from the brochure's
// own "Amenities" icon page (Swimming, Pickleball, Play Area, Cricket Nets,
// Auditorium, Indoor Games, Fitness, Basketball, Tennis Court) plus the
// clubhouse/guest-rooms, gardens, power backup, lift and parking called out
// on the Specifications and floor-plan pages. "Basketball" has no equivalent
// key in the fixed catalog, so it's described in the text above instead of
// mis-tagged to a near-miss key.
const AMENITY_KEYS = [
  "pool",
  "clubhouse",
  "multipurpose_hall",
  "guest_rooms",
  "play_area",
  "indoor_games",
  "gym",
  "cricket_net",
  "tennis",
  "pickleball",
  "garden",
  "power_backup",
  "lift",
  "parking",
];

const IMAGES = [
  "/projects/subishi-serenity/hero-entrance-gate-night.jpg",
  "/projects/subishi-serenity/entrance-gate-day.jpg",
  "/projects/subishi-serenity/villa-exterior-night.jpg",
  "/projects/subishi-serenity/villa-elevation-day.jpg",
  "/projects/subishi-serenity/west-facing-villa-day.jpg",
  "/projects/subishi-serenity/villa-corner-night.jpg",
  "/projects/subishi-serenity/aerial-street-view.jpg",
  "/projects/subishi-serenity/clubhouse-gym.jpg",
  "/projects/subishi-serenity/kids-play-area.jpg",
  "/projects/subishi-serenity/banquet-hall.jpg",
];

// The brochure's own "EAST FACING" / "WEST FACING" sections give full
// elevation + ground/first/second floor plans for both configurations, each
// on a 500 sq yd plot — East Facing totals 5,826 sqft, West Facing totals
// 5,893 sqft. Both have the same room program across the three floors
// (one bedroom on the ground floor, a master bedroom + second bedroom on the
// first floor, and a third bedroom plus home theater/lounge on the second
// floor) — 4 bedrooms total for each.
const FLOOR_PLANS: {
  label: string;
  plotAreaSqyd: number;
  builtUpAreaSqft: number;
  bedrooms: string;
  images: string[];
}[] = [
  {
    label: "East Facing Villa",
    plotAreaSqyd: 500,
    builtUpAreaSqft: 5826,
    bedrooms: "4",
    images: [
      "/projects/subishi-serenity/east-floor-plan-ground.jpg",
      "/projects/subishi-serenity/east-floor-plan-first.jpg",
      "/projects/subishi-serenity/east-floor-plan-second.jpg",
    ],
  },
  {
    label: "West Facing Villa",
    plotAreaSqyd: 500,
    builtUpAreaSqft: 5893,
    bedrooms: "4",
    images: [
      "/projects/subishi-serenity/west-floor-plan-ground.jpg",
      "/projects/subishi-serenity/west-floor-plan-first.jpg",
      "/projects/subishi-serenity/west-floor-plan-second.jpg",
    ],
  },
];

// Transcribed verbatim from the brochure's "Specifications" page, grouped
// into lib/specificationCategories.ts's fixed categories. "Security" has no
// row below since the specifications page doesn't cover it (the gated-
// community security/entrance gate is a site-wide feature, not itemized
// here). "Power Backup" is kept brief and hedged, since the brochure only
// mentions it as a bullet under "Clubhouse & Amenities" (alongside garden
// irrigation) rather than as a per-villa DG specification.
const SPECIFICATIONS: { category: string; details: string }[] = [
  {
    category: "Structure",
    details: "R.C.C framed structure. Quality brickwork in cement mortar.",
  },
  {
    category: "Plastering & Painting",
    details:
      "Plastering — Internal: double coat of cement for a smooth finish; External: double coat of sand-faced cement.\nPainting — External: texture-based paint/Apex paint of Asian/ICI make; Internal: two coats of Acrylic Royal Emulsion paint over a coat of primer and putty; Ceiling: two coats of Acrylic Royal Emulsion paint over a coat of primer and putty.",
  },
  {
    category: "Doors & Windows",
    details:
      "Main Door: engineered B.T wood frame of size 4\" x 7.5\", shutter aesthetically designed with melamine polishing/veneer and designer hardware/Dura Door.\nInternal Doors: engineered B.T wood frame, polished Masonite flush shutters/Dura Door.\nWindows: frames and shutters in aluminium, with glass panels of Fenesta or equivalent make.",
  },
  {
    category: "Flooring",
    details:
      "Vitrified porcelain tiles of AGL/Kajaria brand or equivalent make in bedrooms, living, drawing, dining, and staircase. Bathrooms: anti-skid finish vitrified tiles of AGL/Kajaria or equivalent make. Balconies: clay or ceramic tiles. Parking area: cement-based tiles over a PCC bed. Utility: anti-skid ceramic tiles of AGL/Kajaria or equivalent make.",
  },
  {
    category: "Kitchen",
    details:
      "Utility/Wash: anti-skid ceramic tiles. Provision for washing machine, dishwasher, and a wet area for washing utensils.",
  },
  {
    category: "Toilets & Bathrooms",
    details:
      "Designer Vitrified Tile up to lintel level of AGL/Kajaria make, minimum size 8\" x 16\". Washbasin with hot and cold mixer valve, Duravit/American Standard make or equivalent for all sanitary fittings. Hot and cold wall mixer in the shower. All concealed tanks & C.P fittings of Grohe (chrome-plated) or equivalent make.",
  },
  {
    category: "Plumbing & Sanitary",
    details:
      "Water Supply: ISI mark of GI/Kimplas/CPVC piping. Drainage: ISI mark of PVC SWR sanitary piping. Provision for solar heating & plumbing connection. Overhead tank of 500 to 1000 liters capacity.",
  },
  {
    category: "Electrical",
    details:
      "Concealed copper wiring of Finolex/Anchor or equivalent make, in conduits for lights, fan, plug, and power plug points wherever necessary. Power outlets for air conditioners in living, dining, and bedrooms. Plug points for refrigerator, TV, audio systems, etc. A maximum of 30 plug points, 6 AC points, 60 switches (standard) — additional points charged extra. 3 phase supply for each unit. Miniature Circuit Breakers (MCB) and switches of high quality make.",
  },
  {
    category: "Power Backup",
    details:
      "The brochure's \"Clubhouse & Amenities\" specification bullet lists power backup alongside softened water, STP water recycling, and landscaped gardens with drip/sprinkler irrigation; no separate per-villa DG capacity is stated.",
  },
  {
    category: "Lift / Elevator",
    details: "Dedicated passenger lift provided within each villa, as shown in the floor plans.",
  },
];

// From the brochure's own "Connected by Design" location-map page, sited at
// Toopra Khurd near Maheshwaram. Unlike the Subishi Breeze brochure, this one
// has no drive-time bands ("10 Min Away" etc.) — just a schematic map with
// named landmarks and road/exit references — so everything is kept under one
// plain "Nearby Landmarks" category rather than inventing time estimates.
const NEARBY_PLACES = [
  {
    category: "Nearby Landmarks",
    items: [
      "Rajiv Gandhi International Airport — via ORR Exit 16",
      "ORR Exit 15 — Pedda Golconda",
      "ORR Exit 14 — Tukkuguda",
      "Statue of Equality",
      "The Aga Khan Academy",
      "Manchester Global School",
      "Natco High School",
      "Model School, Palamakula",
      "LV Prasad Eye Institute",
      "Natco Pharma",
      "Credo Life Sciences",
      "JCK Horizon Industrial Park, Hyderabad",
      "Kanha Shanti Vanam",
      "Airport Town",
      "Aura Retreat",
    ].join("\n"),
  },
];

async function main() {
  const existing = await db.query.micrositePages.findFirst({ where: eq(micrositePages.slug, PAGE.slug) });
  if (existing) {
    console.log(`"${PAGE.slug}" already exists (id ${existing.id}) — skipping insert.`);
    sqlite.close();
    return;
  }

  const [page] = await db
    .insert(micrositePages)
    .values({
      slug: PAGE.slug,
      name: PAGE.name,
      tagline: PAGE.tagline,
      developerName: PAGE.developerName,
      developerUrl: PAGE.developerUrl,
      locality: PAGE.locality,
      city: PAGE.city,
      propertyType: PAGE.propertyType,
      constructionStatus: PAGE.constructionStatus,
      areaAcres: PAGE.areaAcres,
      totalUnits: PAGE.totalUnits,
      minAreaSqft: Math.min(...FLOOR_PLANS.map((fp) => fp.builtUpAreaSqft)),
      maxAreaSqft: Math.max(...FLOOR_PLANS.map((fp) => fp.builtUpAreaSqft)),
      bhkOptions: PAGE.bhkOptions,
      reraNumber: PAGE.reraNumber,
      reraVerified: false, // not independently checked against rera.telangana.gov.in; see header note — this brochure gives no RERA number at all
      description: PAGE.description,
      amenities: JSON.stringify(AMENITY_KEYS),
      brochureUrl: PAGE.brochureUrl,
      masterPlanImageUrl: PAGE.masterPlanImageUrl,
      locationMapImageUrl: PAGE.locationMapImageUrl,
      specificationsIntro: PAGE.specificationsIntro,
      contactPhone: PAGE.contactPhone,
      whatsappEnabled: PAGE.whatsappEnabled,
      featured: PAGE.featured,
      published: PAGE.published,
    })
    .returning();

  await db.insert(micrositePageImages).values(IMAGES.map((url, i) => ({ pageId: page.id, url, sortOrder: i })));

  for (let i = 0; i < FLOOR_PLANS.length; i++) {
    const fp = FLOOR_PLANS[i];
    const [created] = await db
      .insert(micrositePageFloorPlans)
      .values({
        pageId: page.id,
        label: fp.label,
        plotAreaSqyd: fp.plotAreaSqyd,
        builtUpAreaSqft: fp.builtUpAreaSqft,
        bedrooms: fp.bedrooms,
        sortOrder: i,
      })
      .returning();
    if (fp.images.length > 0) {
      await db.insert(micrositePageFloorPlanImages).values(fp.images.map((url, j) => ({ floorPlanId: created.id, url, sortOrder: j })));
    }
  }

  await db.insert(micrositePageSpecifications).values(SPECIFICATIONS.map((s, i) => ({ pageId: page.id, ...s, sortOrder: i })));
  await db.insert(micrositePageNearbyPlaces).values(NEARBY_PLACES.map((n, i) => ({ pageId: page.id, ...n, sortOrder: i })));

  console.log(
    `Created "${page.name}" — /${page.slug} (id ${page.id}), ${IMAGES.length} images, ${FLOOR_PLANS.length} floor plans, ${SPECIFICATIONS.length} spec categories, ${NEARBY_PLACES.length} nearby-place groups.`,
  );
  sqlite.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
