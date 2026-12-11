// One-off, insert-only helper for a single blog post — safe to run against a
// live database (it only inserts, checks the slug first, and is a no-op if
// that slug already exists). Matches the pattern of seed-more-locality-guides.ts
// rather than seed.ts (which wipes and reseeds everything).
//
//   npm run db:add-blog-post-apple-kukatpally
//
// Source: the user pointed to three x.com (Twitter) links as the source for
// this post. All three failed to fetch — x.com/Twitter blocks automated
// fetching (robots.txt disallow), and the third link was a bare search URL,
// not a specific post, so it was never a usable source. Every fact below
// instead comes from two independently-fetched, corroborating sources on the
// same real event:
//   - Apple's own newsroom announcement (apple.com/in/newsroom, Dec 10 2026):
//     opening date/time, location (mall name), the "universal design"
//     accessibility features, materials/sustainability details, product
//     lineup, services, Today at Apple sessions, opening-week extras, and
//     the Deirdre O'Brien quote.
//   - Siasat's opening-day report (siasat.com, Dec 10 2026): crowd/atmosphere
//     color, the first customer's story, other visitors' reactions, and
//     confirmation this is Apple's first Telangana / 7th India store.
// No fact below goes beyond what these two sources state — in particular,
// no customer-reported "waited hours" claim is used (Apple's own article
// doesn't address it, and Siasat's own body text only says the first
// customer "arrived in the afternoon" despite its page's meta description
// saying he "waited hours" — the two disagree, so the unconfirmed version is
// left out). No cover image is attached (see header note on copyright
// below), and no claim is made about Kukatpally property values moving as a
// result of the store opening — that would be well beyond what either source
// supports.
import { eq, sql } from "drizzle-orm";
import { db, sqlite } from "./client";
import { blogPosts, users } from "./schema";
import { sanitizeBlogContent } from "../lib/sanitizeHtml";

const SLUG = "apple-opens-first-hyderabad-store-kukatpally";

// No cover image is set here. Apple's own press photography is copyrighted
// and this script doesn't have a licensed photo to attach — an admin with
// rights to a suitable image (e.g. one they took themselves) can add a cover
// image afterward via /admin/blog's edit form, same as any other post.
const POST = {
  slug: SLUG,
  title: "Apple Opens Its First Hyderabad Store — Apple Kukatpally",
  excerpt:
    "Apple's first retail store in Hyderabad, and its first in Telangana, opened December 10 at Lake Shore Mall in Kukatpally — India's first Apple Store built on universal design principles.",
  category: "News",
  contentHtml: `
<p>Apple opened its first retail store in Hyderabad on Thursday, December 10, 2026, at 5&nbsp;p.m. — Apple Kukatpally, inside Lake Shore Mall in Kukatpally. It's the company's seventh store in India and its first in Telangana, following a preview the day before.</p>

<h2>India's first Apple Store built on universal design</h2>
<p>Apple is positioning this store as a first for the country on accessibility: wider access routes for wheelchair users, varied table and seating heights, expanded assisted listening systems, and improved visual and acoustic clarity throughout. The build itself uses sustainably harvested, carbon-storing wood and materials sourced locally from nearby artisans, and like every Apple Store, it runs on 100 percent renewable energy.</p>
<p>"We're thrilled to bring the very best of Apple to even more customers in India," said Deirdre O'Brien, Apple's senior vice president of Retail and People, in the company's opening announcement.</p>

<h2>What's on the shelves</h2>
<p>The store carries Apple's full current lineup — iPhone 18 Pro and Pro Max, iPhone Duo, MacBook Pro with a PROLED XDR Display, Apple Watch Series 12 and Ultra 4, AirPods 5, HomeView, and HomePod mini 2 — alongside the full service lineup: Apple Specialists for shopping help, Creatives for learning sessions, Geniuses for technical support, and dedicated Business Teams. Apple Pickup for online orders and Apple Trade In are both available in-store, with UPI, RuPay, and No Cost EMI (3 or 6 months on eligible products) among the payment options.</p>

<h2>Opening day in Kukatpally</h2>
<p>Dozens of staff in red T-shirts cheered customers in from behind the glass doors as shoppers and photographers crowded around outside to film the moment. The first customer through the door, Bhargav, had been waiting around a month for the store to open — he walked out with an iPhone 18 Pro Max (close to &#8377;1.80 lakh), upgrading from an iPhone 16, saying he expected buying directly from Apple to mean faster service. Other early visitors described the store's size as a draw, and one first-time Apple Store visitor called the brand a "status symbol" in India, while admitting he was less won over by how often Apple ships new products.</p>

<h2>Free sessions and opening-week extras</h2>
<p>Apple Creatives are running free Today at Apple sessions from opening day — "Get Started" walkthroughs for iPhone, Apple Watch, and iPad, plus photography and Apple Pencil drawing workshops, and kids' sessions on making emoji and coding a first app. Sign-up is at apple.com/in/today/kukatpally. Opening week also brings exclusive wallpapers and stickers, a Hyderabad-inspired Apple Music playlist, and a Hyderabad Guide on Apple Maps shot on iPhone 18 Pro Max by photographer Joshua Karthik.</p>

<h2>Why it's worth noting for Kukatpally</h2>
<p>Kukatpally is already one of Hyderabad's more established, well-connected western-corridor localities, and a flagship retail opening like this adds to the area's commercial profile and is likely to bring more footfall through Lake Shore Mall in the near term. That's worth knowing if you're researching the area — but one store opening isn't evidence of a broader shift in property values on its own, and we'd treat any claim along those lines with the same caution we'd apply to any single data point.</p>

<p><em>Details above are drawn from Apple's official December 10, 2026 newsroom announcement and Siasat's opening-day report — see those for the full picture, including current pricing, trade-in values, and EMI terms, which are best checked directly on Apple's own store page.</em></p>
`,
  status: "published" as const,
};

async function main() {
  const existing = await db.query.blogPosts.findFirst({ where: eq(blogPosts.slug, POST.slug) });
  if (existing) {
    console.log(`"${POST.slug}" already exists (id ${existing.id}) — skipping insert.`);
    sqlite.close();
    return;
  }

  // authorId is nullable (see schema.ts) — attributed to the first admin
  // account found, same as any other admin-authored content; left null if
  // no admin account exists yet, rather than guessing an id.
  const admin = await db.query.users.findFirst({ where: eq(users.role, "admin") });

  const [post] = await db
    .insert(blogPosts)
    .values({
      slug: POST.slug,
      title: POST.title,
      excerpt: POST.excerpt,
      category: POST.category,
      contentHtml: sanitizeBlogContent(POST.contentHtml),
      status: POST.status,
      authorId: admin?.id ?? null,
      publishedAt: POST.status === "published" ? sql`(current_timestamp)` : null,
    })
    .returning();

  console.log(`Created "${post.title}" — /blog/${post.slug} (id ${post.id}).`);
  sqlite.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
