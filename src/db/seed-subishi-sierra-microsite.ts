// One-off sample-data script for the independent "Pages" (microsite)
// framework — see schema.ts's micrositePages. Fully independent of the
// projects/listings tables, same as seed-subishi-breeze-microsite.ts. Creates
// the standalone hyderabadnow.in/subishi-sierra page. Safe to run against a
// live database — it only inserts, never wipes existing data. Run with:
//   npm run db:seed-subishi-sierra-microsite
//
// Source: "Sierra brochure v5.pdf" (17-page brochure, the only source PDF
// supplied for this project). Every fact below is transcribed directly from
// it; where a figure isn't given anywhere in the brochure it is left null
// rather than estimated — same "never fabricate" rule as the other microsite
// seed scripts.
//
// RERA note: unlike Subishi Breeze's brochure (which prints two conflicting
// RERA-ish numbers), this brochure prints NO RERA number anywhere — not on
// the cover, back cover, master-layout page, or anywhere else searchable in
// its text layer. reraNumber is therefore left null rather than fabricated
// or borrowed from a sibling Subishi project. reraVerified is false as
// always (never independently checked against rera.telangana.gov.in).
//
// Locality note: the brochure never prints a named village/locality for the
// Sierra site itself (only the developer's Gachibowli corporate-office
// address appears on the back cover). The location-map page (and the
// master-layout page's own road label, "100 ft existing road – Towards
// Maheshwaram Road") place the site directly off Maheshwaram Road, near its
// junction with Mansanpalle Highway and close to "Statue of Equality" and
// the sibling "Subishi Serenity" / "Subishi Breeze" developments — so
// "Maheshwaram Road" (the one place-name actually printed next to the site
// pin) is used as the locality rather than guessing a specific village name
// that isn't printed anywhere.
//
// WhatsApp note: the back-cover contact block prints only a phone number and
// email (no WhatsApp icon/CTA next to the number, unlike some other Subishi
// brochures) — so whatsappEnabled is false here.
//
// Floor-plan note: the brochure gives full elevation + room-by-room floor
// plans (Ground/First/Second floor) for one villa configuration only — 300
// sq yd plot, 3600 sft built-up, G+2, 4 bedrooms (Guest Bedroom on ground
// floor; Master Bedroom + Bedroom-2 on first floor; Bedroom-3/Home Theater
// on second floor) — offered in both East-facing and West-facing orientations.
// There is no 400/800-sq-yd-style multi-configuration range here, so
// min/max area and plot size are set directly from that one figure.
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
  slug: "subishi-sierra",
  name: "Subishi Sierra",
  tagline: "Crafted for Elevated Living",
  developerName: "Subishi",
  developerUrl: "https://www.subishi.com",
  locality: "Maheshwaram Road",
  city: "Hyderabad",
  propertyType: "villa" as const,
  constructionStatus: "under_construction" as const,
  areaAcres: 36,
  totalUnits: 336,
  minAreaSqft: 3600,
  maxAreaSqft: 3600,
  bhkOptions: "4 Bedroom Villas",
  reraNumber: null as string | null,
  description:
    "Subishi Sierra is a 36-acre gated villa community by Subishi on Maheshwaram Road, close to ORR Exit 15 (Pedda Golconda), NH44 and the Statue of Equality, and near the developer's own Subishi Serenity and Subishi Breeze communities. The development spans 336 villas on uniform 300 square yard plots, each a 3,600 sq ft, G+2, 4-bedroom home (Guest Bedroom, Master Bedroom, Bedroom-2 and a Bedroom-3/Home Theater), offered in both East- and West-facing orientations around a landscaped master layout bordering a lake, with a clubhouse, swimming pool with a water feature, a fully equipped gym, a tennis court, a children's play area, and courts for pickleball and badminton.",
  brochureUrl: "/brochures/subishi-sierra.pdf",
  masterPlanImageUrl: "/projects/subishi-sierra/master-plan.jpg",
  locationMapImageUrl: "/projects/subishi-sierra/location-map.jpg",
  specificationsIntro:
    "Exceptional homes begin with exceptional materials. At Subishi, robust red brick walls, precision-engineered aluminium windows, premium fittings, and carefully curated finishes come together to create residences that are as durable as they are beautiful.",
  contactPhone: "+91 89199 38932",
  whatsappEnabled: false,
  featured: true,
  published: true,
};

// Mapped onto lib/amenities.ts's fixed AMENITIES catalog from the brochure's
// own "Live Exceptionally" icon page (Auditorium, Swimming Pool, Pickleball,
// Play Area, Cricket, Indoor Games, Fitness, Guest Bedrooms, Basketball,
// Yoga Studio, Walking Track, Tennis, Volleyball, Badminton) plus the
// clubhouse, landscaped parks, DG backup, lift and parking called out
// elsewhere in the brochure. "Auditorium" has no exact equivalent in the
// fixed catalog (closest is multipurpose_hall, same substitution used for
// Subishi Breeze). "Basketball" and "Volleyball" have no match at all in the
// catalog, so both are described in the free-text description above instead
// of being mis-tagged to a near-miss key.
const AMENITY_KEYS = [
  "pool",
  "clubhouse",
  "multipurpose_hall",
  "play_area",
  "cricket_net",
  "indoor_games",
  "gym",
  "guest_rooms",
  "yoga",
  "jogging_track",
  "tennis",
  "badminton",
  "pickleball",
  "garden",
  "power_backup",
  "lift",
  "parking",
];

const IMAGES = [
  "/projects/subishi-sierra/hero-exterior.jpg",
  "/projects/subishi-sierra/street-view-villas.jpg",
  "/projects/subishi-sierra/east-facing-exterior.jpg",
  "/projects/subishi-sierra/west-facing-exterior.jpg",
  "/projects/subishi-sierra/amenity-fitness-center.jpg",
  "/projects/subishi-sierra/amenity-tennis-court.jpg",
  "/projects/subishi-sierra/amenity-swimming-pool.jpg",
  "/projects/subishi-sierra/amenity-play-area.jpg",
];

// The brochure's own "EAST FACING" / "WEST FACING" sections give full
// elevation + room-by-room floor plans (Ground, First, Second floor) for the
// single 300 sq yd / 3600 sft villa configuration, in both orientations.
const FLOOR_PLANS: {
  label: string;
  plotAreaSqyd: number;
  builtUpAreaSqft: number | null;
  bedrooms: string | null;
  images: string[];
}[] = [
  {
    label: "East Facing Villa — 300 Sq Yd",
    plotAreaSqyd: 300,
    builtUpAreaSqft: 3600,
    bedrooms: "4",
    images: ["/projects/subishi-sierra/east-floor-plan-ground-first.jpg", "/projects/subishi-sierra/east-floor-plan-second.jpg"],
  },
  {
    label: "West Facing Villa — 300 Sq Yd",
    plotAreaSqyd: 300,
    builtUpAreaSqft: 3600,
    bedrooms: "4",
    images: ["/projects/subishi-sierra/west-floor-plan-ground-first.jpg", "/projects/subishi-sierra/west-floor-plan-second.jpg"],
  },
];

// Transcribed from the brochure's "Specifications" page, grouped into
// lib/specificationCategories.ts's fixed categories. "Security" has no row
// below since the specifications page doesn't cover it (same as Subishi
// Breeze's seed script). One minor correction: the brochure's text layer
// renders a word in the "Internal Doors" line as "flush flutters", which is
// almost certainly a font-encoding artifact of the PDF's custom typeface
// (pdftotext mis-decoding "sh" as "fl") rather than a real word — corrected
// to "flush shutters" below, the standard term used for the identical
// fixture elsewhere in this same spec sheet.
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
      "Main door: engineered B.T. wood frame of size 4' x 7.5', aesthetically designed shutter with melamine polishing/veneer and designer hardware.\nInternal doors: engineered B.T. wood frame with polished masonite flush shutters.\nWindows: aluminium frames and shutters with glass panels, of Fenesta or equivalent make.",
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

// From the brochure's own drive-time location page, which groups nearby
// places by drive time rather than by type — kept as the brochure's own four
// time-band categories, exact places and groupings as printed. (These
// overlap heavily with Subishi Breeze's own nearby-places list because the
// two developments sit a few minutes apart on the same stretch of
// Maheshwaram Road — confirmed independently from this brochure's own
// location-map page, not copied over.)
const NEARBY_PLACES = [
  {
    category: "Less than 10 Min Away",
    items: ["NH44", "ORR Exit 15", "Statue of Equality", "JIMS Hospital", "E City Maheshwaram", "Wipro Enterprises", "Subishi Serenity Homes"].join("\n"),
  },
  {
    category: "About 20 Min Away",
    items: ["RGI Airport", "DPS Aerocity", "Amity University", "LV Prasad Eye Institute", "Sancta Maria International School", "Basil Woods School"].join("\n"),
  },
  {
    category: "A Short Drive Away",
    items: ["Neopolis", "The Aga Khan Academy", "Manchester Global School", "Bharat Future City", "Wonderla Amusement Park", "Kanha Shanti Vanam", "Horizon Industrial Park"].join("\n"),
  },
  {
    category: "A Comfortable Drive Away",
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
