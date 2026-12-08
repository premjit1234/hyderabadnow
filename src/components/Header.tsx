import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getSiteSettings, getSocialLinks, getUnreadConversationCountForUser } from "@/db/queries";
import { logoutAction } from "@/app/actions";
import SocialIcon from "@/components/SocialIcon";
import MobileNav from "@/components/MobileNav";

export default async function Header() {
  const [session, { logoUrl }, socialLinks] = await Promise.all([
    getSession(),
    getSiteSettings(),
    getSocialLinks(),
  ]);
  const canPost = session && (session.role === "agent" || session.role === "seller" || session.role === "admin");
  const unreadMessages = session ? await getUnreadConversationCountForUser(session.id) : 0;

  // Same set of links as the desktop nav below — kept in one place so the
  // hamburger menu (shown only below `md`, see MobileNav) never drifts out
  // of sync with it.
  const navItems = [
    { href: "/browse?listingType=sale", label: "Buy" },
    { href: "/browse?listingType=rent", label: "Rent" },
    { href: "/post-listing", label: "Sell" },
    { href: "/browse", label: "All listings" },
    { href: "/projects", label: "Projects" },
    { href: "/featured-projects", label: "Featured Projects" },
    { href: "/areas", label: "Neighborhood" },
    { href: "/blog", label: "Blog" },
    ...(canPost ? [{ href: "/dashboard", label: "My listings" }] : []),
    ...(session ? [{ href: "/messages", label: unreadMessages > 0 ? `Messages (${unreadMessages})` : "Messages" }] : []),
    ...(session?.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
      {/* A slim utility bar for social links at the very top of the page,
          separate from the matching row in the footer — hidden entirely
          when no links are configured, and hidden on mobile to keep the
          header compact there (same pattern as the nav items below). */}
      {socialLinks.length > 0 && (
        <div className="hidden border-b border-stone-100 bg-stone-50 sm:block">
          <div className="mx-auto flex max-w-7xl justify-end gap-3 px-4 py-1.5 sm:px-6">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className="text-stone-400 transition hover:text-indigo-600"
              >
                <SocialIcon platform={link.platform} className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          {logoUrl ? (
            <span className="relative block h-9 w-auto min-w-[36px]">
              {/* Admin-uploaded logo — unknown dimensions, so an intrinsic-size
                  <img> (not next/image's fill/width-height modes) fits the header
                  height while keeping the image's own aspect ratio. */}
              <img src={logoUrl} alt="HyderabadNow" className="h-9 w-auto object-contain" />
            </span>
          ) : (
            <>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white">
                H
              </span>
              {/* Hidden below `sm` so the mobile header (icon-only logo) has
                  room for the "All listings"/"Post a property" buttons plus
                  the hamburger without overflowing on narrow phones — the
                  full wordmark comes back once there's space for it. */}
              <span className="hidden text-lg font-bold tracking-tight text-stone-900 sm:inline">
                hyderabad<span className="text-indigo-600">now</span>
              </span>
            </>
          )}
        </Link>

        <nav className="hidden items-center gap-6 text-[15px] font-medium text-stone-700 md:flex">
          <Link href="/browse?listingType=sale" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
            Buy
          </Link>
          <Link href="/browse?listingType=rent" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
            Rent
          </Link>
          <Link href="/post-listing" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
            Sell
          </Link>
          <Link href="/browse" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
            All listings
          </Link>
          <Link href="/projects" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
            Projects
          </Link>
          <Link href="/featured-projects" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
            Featured Projects
          </Link>
          <Link href="/areas" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
            Neighborhood
          </Link>
          <Link href="/blog" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
            Blog
          </Link>
          {canPost && (
            <Link href="/dashboard" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
              My listings
            </Link>
          )}
          {session && (
            <Link
              href="/messages"
              className="flex items-center gap-1.5 border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700"
            >
              Messages
              {unreadMessages > 0 && (
                <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                  {unreadMessages}
                </span>
              )}
            </Link>
          )}
          {session?.role === "admin" && (
            <Link href="/admin" className="border-b-2 border-transparent py-1 hover:border-indigo-600 hover:text-indigo-700">
              Admin
            </Link>
          )}
        </nav>

        <div className="ml-auto hidden items-center gap-4 md:flex">
          <Link
            href="/post-listing"
            className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-[15px] font-semibold text-white shadow-soft transition hover:from-indigo-700 hover:to-violet-700"
          >
            Post a property
          </Link>
          {session ? (
            <div className="flex items-center gap-4 text-[15px]">
              <Link href="/dashboard" className="hidden font-medium text-stone-700 hover:text-indigo-600 sm:inline">
                {session.name.split(" ")[0]}
              </Link>
              <form action={logoutAction}>
                <button className="font-medium text-stone-700 hover:text-stone-950" type="submit">
                  Log out
                </button>
              </form>
            </div>
          ) : (
            <>
              <Link href="/login" className="hidden text-[15px] font-medium text-stone-700 hover:text-stone-950 sm:inline">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-indigo-950 px-4 py-2 text-[15px] font-semibold text-white hover:bg-indigo-900"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2 md:hidden">
          <Link href="/browse" className="text-sm font-semibold whitespace-nowrap text-stone-700 hover:text-indigo-600">
            All listings
          </Link>
          <Link
            href="/post-listing"
            className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap text-white shadow-soft transition hover:from-indigo-700 hover:to-violet-700"
          >
            Post a property
          </Link>
          <MobileNav
            navItems={navItems}
            session={session ? { name: session.name } : null}
            logoutAction={logoutAction}
          />
        </div>
      </div>
    </header>
  );
}
