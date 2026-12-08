// One-off sample-data script for the independent "Pages" (microsite)
// framework — see schema.ts's micrositePages. Fully independent of the
// projects/listings tables, same as seed-subishi-breeze-microsite.ts. Creates
// the standalone hyderabadnow.in/subishi-nirvana-250 page. Safe to run
// against a live database — it only inserts, never wipes existing data. Run
// with:
//   npm run db:seed-subishi-nirvana-250-microsite
//
// Source: a single PDF supplied by the user — "Nirvana 250 Brochure v2.pdf"
// (17 pages). Every fact below is transcribed directly from it; where a
// figure isn't given, it is left null rather than estimated — same
// "never fabricate" rule as the other seed-*-microsite.ts scripts.
//
// RERA note: unlike Subishi Breeze's brochure (which printed a "TS RERA"
// number on its cover), this Nirvana brochure does not print any RERA number
// anywhere — not on the cover, the project-overview page, the specifications
// pages, or the back-cover contact page (all 17 pages were checked, both as
// extracted text and as rendered images, for any instance of "RERA").
// reraNumber is therefore left null rather than guessed, and reraVerified is
// false as usual (never independently checked against rera.telangana.gov.in).
//
// Plot-size note: the brochure's own "Project Overview" page states
// "43 ACRES / 443 VILLAS / 250 SQYDS / 2960 SFT" — matching this page's
// "250" name — but the brochure's own floor-plan pages ("East Facing" /
// "West Facing") are explicitly labelled "400 SQYDS | 4500 SFT", not 250/2960.
// Both figures are the brochure's own and are kept: the overview stat is used
// for this page's top-level areaAcres/totalUnits/min-max area fields (since
// it's what names and summarizes the project), while the two floor-plan
// entries below use the plot size/built-up area actually printed on their
// own pages (400 sq yd / 4,500 sft), since those are the only configurations
// the brochure gives a room-by-room layout for. No floor plan for a 250 sq
// yd / 2,960 sft unit is included in the source PDF, so none is invented
// here.
//
// Locality note: the brochure gives no text address for the project site
// itself (only Subishi Infra's corporate office address, on the back cover).
// The project's own location map (page 14) places the "Subishi Nirvana" pin
// directly on "Maheshwaram Rd", at its junction with "Mansanpalle Highway",
// next to the same developer's "Subishi Breeze", "Subishi Serenity" and
// "Subishi Sierra" pins, between ORR Exit 15 and E-City Maheshwaram —
// "Maheshwaram" is used as the locality on that basis.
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
  slug: "subishi-nirvana-250",
  name: "Subishi Nirvana 250",
  tagline: "Simply Exceptional",
  developerName: "Subishi",
  developerUrl: "https://www.subishi.com",
  locality: "Maheshwaram",
  city: "Hyderabad",
  propertyType: "villa" as const,
  constructionStatus: "under_construction" as const,
  areaAcres: 43,
  totalUnits: 443,
  // From the brochure's own "Project Overview" stats (250 Sqyds / 2960 Sft)
  // — see the plot-size note above re: the 400/4500 figures on the
  // individual floor-plan pages.
  minAreaSqft: 2960,
  maxAreaSqft: 2960,
  bhkOptions: "4 Bedroom Villas",
  reraNumber: null,
  description:
    "Subishi Nirvana is a 43-acre gated villa community by Subishi on Maheshwaram Road, near its junction with the Mansanpalle Highway, close to Subishi's own Breeze, Serenity and Sierra communities and about 20 minutes from Rajiv Gandhi International Airport. The development spans 443 villas inspired by classical architecture, laid out around a central park and a clubhouse offering a swimming pool, fully equipped gym, auditorium/banquet hall, children's play area, and courts for pickleball, cricket, tennis and badminton. Every villa is built on an RCC-framed structure with quality red brickwork, aluminium-framed windows and a dedicated passenger lift connecting all three floors.",
  brochureUrl: "/brochures/subishi-nirvana-250.pdf",
  masterPlanImageUrl: "/projects/subishi-nirvana-250/master-plan.jpg",
  locationMapImageUrl: "/projects/subishi-nirvana-250/location-map.jpg",
  specificationsIntro:
    "Built on a foundation of uncompromising quality, every Subishi home is crafted with carefully selected materials and precision workmanship — from robust red brick construction and aluminium windows to premium fittings and refined finishes, every detail is chosen to deliver lasting strength, comfort, and timeless appeal.",
  contactPhone: "+91 89199 38932",
  // The back-cover contact page lists only a phone number and email
  // (info@subishi.com) — no WhatsApp icon or CTA appears anywhere in the
  // brochure, unlike some other Subishi microsite pages.
  whatsappEnabled: false,
  featured: true,
  published: true,
};

// Mapped onto lib/amenities.ts's fixed AMENITIES catalog from the brochure's
// own "Your Daily Retreat" icon page (Auditorium, Swimming Pool, Pickleball,
// Play Area, Basketball, Indoor Games, Fitness, Cricket, Yoga Studio,
// Walking Track, Tennis, Volleyball, Badminton, Guest Rooms) plus the
// clubhouse and central park called out in the "Amenities" text, and the
// parking/power-backup items from the specifications page. "Basketball" and
// "Volleyball" have no exact equivalent in the fixed catalog (closest sports
// keys are cricket_net/tennis/badminton/pickleball) — both are called out in
// the description text above instead of being mis-tagged. "Auditorium" is
// mapped to multipurpose_hall, the closest available key, same convention as
// seed-subishi-breeze-microsite.ts.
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
  "pickleball",
  "tennis",
  "badminton",
  "guest_rooms",
  "garden",
  "power_backup",
  "lift",
  "parking",
];

const IMAGES = [
  "/projects/subishi-nirvana-250/hero-exterior.jpg",
  "/projects/subishi-nirvana-250/street-view.jpg",
  "/projects/subishi-nirvana-250/villa-overview.jpg",
  "/projects/subishi-nirvana-250/east-villa-aerial.jpg",
  "/projects/subishi-nirvana-250/west-villa-closeup.jpg",
  "/projects/subishi-nirvana-250/amenity-pool.jpg",
  "/projects/subishi-nirvana-250/amenity-gym.jpg",
  "/projects/subishi-nirvana-250/amenity-play.jpg",
  "/projects/subishi-nirvana-250/amenity-auditorium.jpg",
];

// The brochure's own "East Facing" / "West Facing" sections give full
// elevation + floor plans (ground/first/second floor) only for the 400 sq yd
// villas (4,500 sft each). Room labels across the three floors — Bedroom 1
// (ground floor), Master Bedroom + Bedroom 2 (first floor), and Bedroom
// 3/Home Theater (second floor) — total 4 bedrooms; each floor plan also
// shows a dedicated lift. No 250 sq yd floor plan is given anywhere in the
// brochure (see plot-size note above), so only these two configurations are
// recorded here.
const FLOOR_PLANS: {
  label: string;
  plotAreaSqyd: number;
  builtUpAreaSqft: number | null;
  bedrooms: string | null;
  images: string[];
}[] = [
  {
    label: "East Facing Villa — 400 Sq Yd",
    plotAreaSqyd: 400,
    builtUpAreaSqft: 4500,
    bedrooms: "4",
    images: [
      "/projects/subishi-nirvana-250/east-floor-plan-ground.jpg",
      "/projects/subishi-nirvana-250/east-floor-plan-first.jpg",
      "/projects/subishi-nirvana-250/east-floor-plan-second.jpg",
    ],
  },
  {
    label: "West Facing Villa — 400 Sq Yd",
    plotAreaSqyd: 400,
    builtUpAreaSqft: 4500,
    bedrooms: "4",
    images: [
      "/projects/subishi-nirvana-250/west-floor-plan-ground.jpg",
      "/projects/subishi-nirvana-250/west-floor-plan-first.jpg",
      "/projects/subishi-nirvana-250/west-floor-plan-second.jpg",
    ],
  },
];

// Transcribed verbatim from the brochure's "Specifications" page, grouped
// into lib/specificationCategories.ts's fixed categories. "Security" has no
// row below since the specifications page doesn't cover it (same omission as
// seed-subishi-breeze-microsite.ts).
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
      "Main door: engineered B.T. wood frame of size 4' x 7.5', aesthetically designed shutter with melamine polishing/veneer and designer hardware.\nInternal doors: engineered B.T. wood frame with polished masonite flush shutters.\nWindows: aluminium frames and shutters with glass panels of high-quality make.",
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
      "Water supply: ISI mark GI/Kimplast/CPVC piping. Drainage: ISI mark PVC SWR sanitary piping. Softened water supply. STP provided for water recycling. Provision for solar heater plumbing connection. Overhead tank of 500–1000 litre capacity.",
  },
  {
    category: "Electrical",
    details:
      "Concealed copper wiring of Finolex/Anchor or equivalent make, in conduits for lights, fans, plugs and power points wherever necessary. Power outlets for air conditioners in all bedrooms. Plug points for refrigerator, TV and audio systems wherever necessary. A maximum of 30 plug points, 6 AC points and 60 switches are standard; additional points are chargeable. 3-phase supply for each unit. Miniature circuit breakers (MCB) and switches of reputed make.",
  },
  {
    category: "Power Backup",
    details: "DG backup of 3 KVA per home shall be provided.",
  },
  {
    category: "Lift / Elevator",
    details: "Dedicated passenger lift provided within each villa, as shown in the floor plans.",
  },
];

// From the brochure's own location-map page, which groups nearby places by
// drive time — kept as the brochure's own four time-band categories, exact
// places and groupings as printed.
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
      reraVerified: false, // not independently checked against rera.telangana.gov.in; see header note — this brochure prints no RERA number at all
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
