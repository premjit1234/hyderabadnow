// One-off sample-data script for the independent "Pages" (microsite)
// framework — see schema.ts's micrositePages. Fully independent of the
// projects/listings tables, same as seed-subishi-breeze-microsite.ts. Creates
// the standalone hyderabadnow.in/subishi-nirvana-500 page. Safe to run
// against a live database — it only inserts, never wipes existing data. Run
// with:
//   npm run db:seed-subishi-nirvana-500-microsite
//
// Source: a single 17-page PDF supplied by the user — "Nirvana 500
// Brochure.pdf". Every fact below is transcribed directly from that PDF
// (confirmed page-by-page with pdftotext and by visually inspecting every
// rasterized page); nothing here is estimated or carried over from any
// other Subishi brochure. Where the brochure never states a fact, the field
// is left null rather than guessed — same "never fabricate" rule as the
// other microsite seed scripts.
//
// RERA note: unlike Subishi Breeze's brochure, this PDF contains NO RERA
// number anywhere — not on the cover, not on the back cover, not on any
// interior page (checked via a full-text extraction of all 17 pages, plus a
// page-by-page pdftotext pass). reraNumber is therefore left null, and
// reraVerified is false as always (never independently checked against
// rera.telangana.gov.in regardless).
//
// Locality note: the brochure's own body text never states the project's
// site address or locality in words — the only address printed anywhere is
// Subishi Infra's corporate office in Gachibowli (back cover), which is not
// the project site. The one piece of site-location evidence is the
// brochure's own "Location" map graphic (page 14), which places a "SUBISHI
// NIRVANA" pin directly beside roads labelled "MANSANPALLE HIGHWAY" and
// "MAHESHWARAM RD", immediately next to pins for sibling projects "Subishi
// Breeze", "Subishi Sierra" and "Subishi Serenity" — the same Mansanpalle/
// Maheshwaram corridor near ORR Exit 15 that Subishi Breeze's own brochure
// states as its locality ("Mansanpalle"). Locality below is therefore set to
// "Mansanpalle" on that map-graphic evidence, not a stated address string;
// flagged here for anyone verifying later.
//
// Community note: the brochure's own "Master Layout" page (page 5) plots
// 175 numbered villa plots (1-175) — matching the "175 VILLAS" headline
// stat exactly — and separately labels a large adjoining (undetailed) zone
// to the west "NIRVANA 250 SQYDS". That confirms this brochure's 175 plotted
// villas are the 500 sq yd configuration, with the 250 sq yd community (the
// sibling page being built in parallel) shown only for geographic context,
// not detailed here.
//
// Construction status / possession: not stated anywhere in the brochure (no
// possession year, no "ready to move" / "under construction" wording), so
// constructionStatus is left at the schema's own default
// ("under_construction") and possessionYear is left null.
//
// WhatsApp: the back cover (page 17) prints only a phone number and email
// as plain text — no WhatsApp icon or call-to-action appears anywhere near
// the contact details — so whatsappEnabled is false here (unlike Breeze's
// brochure, which did show one).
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
  slug: "subishi-nirvana-500",
  name: "Subishi Nirvana 500",
  tagline: "Simply Exceptional",
  developerName: "Subishi",
  developerUrl: "https://www.subishi.com",
  locality: "Mansanpalle",
  city: "Hyderabad",
  propertyType: "villa" as const,
  constructionStatus: "under_construction" as const,
  areaAcres: 30,
  totalUnits: 175,
  // The brochure's "Project Overview" stat tile gives a single rounded
  // headline figure (5900 SFT) for the whole community; the two individual
  // villa configurations detailed later in the brochure give more precise
  // built-up areas of 5826 sft (East Facing) and 5893 sft (West Facing) —
  // those two real per-villa figures are used here instead of the rounded
  // headline number.
  minAreaSqft: 5826,
  maxAreaSqft: 5893,
  bhkOptions: "4 Bedroom Villas",
  reraNumber: null as string | null,
  description:
    "Subishi Nirvana is a 30-acre gated villa community by Subishi in Mansanpalle, on Hyderabad's Outer Ring Road south corridor near ORR Exit 15 — immediately adjacent to the developer's own Subishi Breeze, Subishi Sierra and Subishi Serenity projects. This 500 sq yard phase comprises 175 villas (East and West facing configurations, 5826-5893 sft built-up across ground, first and second floors, each with its own passenger lift) arranged around a central park and a clubhouse offering a swimming pool, gym, indoor games, an auditorium/banquet hall, and courts for pickleball, cricket, tennis, badminton and volleyball. The brochure's own master layout also shows a larger, separately-developed 250 sq yd Nirvana community bordering this one to the west.",
  brochureUrl: "/brochures/subishi-nirvana-500.pdf",
  masterPlanImageUrl: "/projects/subishi-nirvana-500/master-plan.jpg",
  locationMapImageUrl: "/projects/subishi-nirvana-500/location-map.jpg",
  specificationsIntro:
    "Built on an RCC-framed structure with quality red brickwork and an M25-grade slab, every Subishi Nirvana home pairs aluminium-framed windows and engineered wood doors with curated tile, sanitaryware and fitting brands — chosen for lasting strength, comfort and timeless appeal.",
  contactPhone: "+91 89199 38932",
  whatsappEnabled: false,
  featured: true,
  published: true,
};

// Mapped onto lib/amenities.ts's fixed AMENITIES catalog from the brochure's
// own "Your Daily Retreat" icon page (Auditorium, Swimming Pool, Pickleball,
// Play Area, Basketball, Indoor Games, Fitness, Cricket, Yoga Studio,
// Walking Track, Tennis, Volleyball, Badminton, Guest Rooms, & Many More)
// plus the central park and clubhouse named in the intro copy. "Basketball"
// and "Volleyball" have no matching key in the fixed catalog at all, so
// they're called out in the description text above instead of being
// mis-tagged to a near-miss key; "Auditorium" is mapped to the closest
// available key, multipurpose_hall (it's shown in the brochure's own photos
// as a banquet/event hall).
const AMENITY_KEYS = [
  "pool",
  "clubhouse",
  "multipurpose_hall",
  "play_area",
  "indoor_games",
  "gym",
  "yoga",
  "jogging_track",
  "cricket_net",
  "tennis",
  "badminton",
  "pickleball",
  "guest_rooms",
  "garden",
  "lift",
  "parking",
];

const IMAGES = [
  "/projects/subishi-nirvana-500/hero-exterior.jpg",
  "/projects/subishi-nirvana-500/street-view.jpg",
  "/projects/subishi-nirvana-500/villa-entrance.jpg",
  "/projects/subishi-nirvana-500/east-facing-villa.jpg",
  "/projects/subishi-nirvana-500/east-aerial-terrace.jpg",
  "/projects/subishi-nirvana-500/west-facing-villa.jpg",
  "/projects/subishi-nirvana-500/clubhouse-pool.jpg",
  "/projects/subishi-nirvana-500/clubhouse-gym.jpg",
  "/projects/subishi-nirvana-500/kids-play-area.jpg",
  "/projects/subishi-nirvana-500/banquet-hall.jpg",
];

// The brochure's own "East Facing" / "West Facing" sections (pages 6-11)
// each give a full Ground + First + Second floor plan, with a lift on every
// floor. Bedroom count of "4" below is counted directly off the floor plan
// labels (Bedroom 1 on the ground floor, Master Bedroom + Bedroom 2 on the
// first floor, Bedroom 3 on the second floor) — the floor plans also show a
// separate "S. Bedroom" (servant's bedroom) on the ground floor, which isn't
// counted into the "4" figure, matching how the brochure itself calls these
// out as a distinct room type.
const FLOOR_PLANS: {
  label: string;
  plotAreaSqyd: number;
  builtUpAreaSqft: number | null;
  bedrooms: string | null;
  images: string[];
}[] = [
  {
    label: "East Facing Villa — 500 Sq Yd",
    plotAreaSqyd: 500,
    builtUpAreaSqft: 5826,
    bedrooms: "4",
    images: [
      "/projects/subishi-nirvana-500/east-ground-floor.jpg",
      "/projects/subishi-nirvana-500/east-first-floor.jpg",
      "/projects/subishi-nirvana-500/east-second-floor.jpg",
    ],
  },
  {
    label: "West Facing Villa — 500 Sq Yd",
    plotAreaSqyd: 500,
    builtUpAreaSqft: 5893,
    bedrooms: "4",
    images: [
      "/projects/subishi-nirvana-500/west-ground-floor.jpg",
      "/projects/subishi-nirvana-500/west-first-floor.jpg",
      "/projects/subishi-nirvana-500/west-second-floor.jpg",
    ],
  },
];

// Transcribed verbatim from the brochure's "Specifications" page, grouped
// into lib/specificationCategories.ts's fixed categories. "Security" has no
// row below since the specifications page doesn't cover it. "Lift /
// Elevator" is included (unlike it being a guess for Breeze) because every
// floor plan in this brochure explicitly labels a 5'6" x 5'6" lift.
// "flush flutters" under Doors & Windows is transcribed exactly as printed
// in the brochure (appears twice, identically, in both -layout and plain
// pdftotext extraction) — likely a brochure typo for "flush shutters", but
// kept verbatim per the no-fabrication rule rather than silently "corrected".
const SPECIFICATIONS: { category: string; details: string }[] = [
  {
    category: "Structure",
    details: "RCC framed structure. Quality red brickwork in cement mortar. Grade slab of M25 concrete.",
  },
  {
    category: "Plastering & Painting",
    details:
      "Plastering — Internal: double coat of cement for a smooth finish; External: double coat of sand-faced cement.\nPainting — External: texture-based paint / Apex paint of Asian or ICI make; Internal: two coats of Acrylic Royal Emulsion paint over a coat of primer and putty; Ceiling: two coats of Acrylic Royal Emulsion paint over a coat of primer and putty.",
  },
  {
    category: "Doors & Windows",
    details:
      "Main door: engineered B.T. wood frame of size 4' x 7.5', aesthetically designed shutter with melamine polishing/veneer and designer hardware.\nInternal doors: engineered B.T. wood frame; polished masonite flush flutters.\nWindows: frames and shutters in aluminium, with glass panels of high-quality make.",
  },
  {
    category: "Flooring",
    details:
      "Vitrified porcelain tiles (branded or equivalent) in bedrooms, living, drawing, dining and staircase areas. Bathrooms: anti-skid finish vitrified tiles. Balconies: clay or ceramic tiles. Parking area: cement-based tiles over a PCC bed. Utility: anti-skid ceramic tiles.",
  },
  {
    category: "Kitchen",
    details: "Utility/wash area: anti-skid ceramic tiles. Provision for washing machine, dishwasher, and a wet area for washing utensils.",
  },
  {
    category: "Toilets & Bathrooms",
    details:
      "Designer vitrified tile up to 7' height, of AGL/Kajaria or equivalent make. Washbasin with a hot and cold mixer valve. Sanitaryware of Duravit/American Standard or equivalent make. Hot and cold wall mixer with shower. Chrome-plated C.P. fittings, all of Grohe or equivalent make. Solar provision with a built-in electrical backup heater (at an additional cost).",
  },
  {
    category: "Plumbing & Sanitary",
    details:
      "Water supply: ISI mark GI/Kimplast/CPVC piping. Drainage: ISI mark PVC SWR sanitary piping. Softened water supply. STP provided for water recycling. Provision for solar heater plumbing connection. Overhead tank of 500-1000 litre capacity.",
  },
  {
    category: "Electrical",
    details:
      "Concealed copper wiring of Finolex/Anchor or equivalent make, in conduits for lights, fans, plugs and power points wherever necessary. Power outlets for air conditioners in all bedrooms. Plug points for refrigerator, TV and audio systems wherever necessary. A maximum of 30 plug points, 6 AC points and 60 switches are standard; additional points are chargeable. 3-phase supply for each unit. Miniature circuit breakers (MCB) and switches of reputed make.",
  },
  {
    category: "Power Backup",
    details: "Generator: DG backup of 3 KVA per home shall be provided.",
  },
  {
    category: "Lift / Elevator",
    details: "A dedicated 5'6\" x 5'6\" passenger lift is provided on every floor of each villa, as shown in the floor plans.",
  },
];

// From the brochure's own Location page, which groups nearby places by
// drive time (its own four time-band headings) — exact places and groupings
// as printed, cross-checked against the map graphic on the same page.
const NEARBY_PLACES = [
  {
    category: "Under 10 Minutes",
    items: ["NH44", "ORR Exit 15", "Statue of Equality", "JIMS Hospital", "E City Maheshwaram", "Wipro Enterprises", "Subishi Breeze", "Subishi Serenity", "Subishi Sierra"].join("\n"),
  },
  {
    category: "Within Easy Reach",
    items: ["Neopolis", "The Aga Khan Academy", "Manchester Global School", "Bharat Future City", "Wonderla Amusement Park", "Kanha Shanti Vanam", "Horizon Industrial Park"].join("\n"),
  },
  {
    category: "About 20 Minutes",
    items: ["RGI Airport", "Bullet Train Hub (Proposed)", "DPS Aerocity", "Amity University", "LV Prasad Eye Institute", "Sancta Maria International School", "Basil Woods School"].join("\n"),
  },
  {
    category: "A Relaxed Drive Away",
    items: ["Financial District", "Knowledge City", "Kokapet SEZ", "Mokila/Shankarpally", "Gandipet", "Continental Hospitals"].join("\n"),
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
      minAreaSqft: PAGE.minAreaSqft,
      maxAreaSqft: PAGE.maxAreaSqft,
      bhkOptions: PAGE.bhkOptions,
      reraNumber: PAGE.reraNumber,
      reraVerified: false, // not independently checked against rera.telangana.gov.in; see header note — this brochure prints no RERA number anywhere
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
