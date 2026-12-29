import Link from "next/link";

// Home page "Experience": how each product performed and what I worked on, newest role first.
// Where each number comes from:
//   Owting: GA4 first_open users, May to Dec 2026 (863). Owting is under NDA, so get their OK before this is published.
//   Eatsy: dashboard export, Jan to Mar 2025 against Apr to mid June 2026. A reservation is made when the diner reaches the confirmation
//     screen (the Confirm button only checks attendance). Reservations went from about 1,200 to 8,000 a month; reservations per restaurant
//     page visit went from 13% to 40%. Page views also grew, so this is not design alone.
//   WishMobile: the company's public product page (product-wide customer return rate).
const EXPERIENCE = [
  {
    company: "Owting",
    dates: "2025 to now",
    summary: "A social app for planning things to do together in person. I led the rebrand and relaunch.",
    highlights: "AI event planner, paid events, Moments",
    stat: "800+",
    statLabel: "new users since the May 2026 relaunch",
    slug: "ai-event-planning",
    logo: "owting%20logo.svg",
    logoSize: "w-9 max-h-9",
    tilt: "-3deg",
  },
  {
    company: "Eatsy",
    dates: "2025 to 2026",
    summary: "Restaurant reservations, used by 30+ restaurants. Booking rate rose from 13% to 40%.",
    highlights: "Diner booking flow, reservations and table assignment, customer profiles, design system",
    stat: "7×",
    statLabel: "monthly reservations during my time there, from about 1,200 to 8,000",
    slug: "auto-table-assignment",
    logo: "eatsy-logo.webp",
    logoSize: "w-9 max-h-9",
    tilt: "2deg",
  },
  {
    company: "WishMobile",
    dates: "2022 to 2023",
    summary: "A CRM for beauty businesses, later extended to retail and consumer brands.",
    highlights: "Loyalty marketplace, deposit booking, customer profiles and segments",
    stat: "+17%",
    statLabel: "customer return rate, as reported by the company",
    slug: "crm-marketplace",
    logo: "wishmobile%20logo.webp",
    logoSize: "size-11", // the file has its own white margin, so it is drawn larger
    tilt: "-2deg",
  },
];

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function ExperienceSection() {
  return (
    // Follows the hero directly, so its top 18px sits under the torn edge.
    <section id="experience" className="relative -mt-[18px] bg-snow px-6 pt-[calc(6rem+18px)] sm:px-10 sm:pt-[calc(8rem+18px)]">
      <div className="mx-auto max-w-[960px] font-manrope text-[#111]">
        <h2 className="mb-10 text-center font-heading text-[2rem] font-bold text-[#111] sm:text-[2.5rem]">Experience</h2>

        {/* Sticker rows: the same black outline and hard shadow as the hero labels. */}
        <ul className="m-0 list-none divide-y-2 divide-[#111] rounded-2xl border-2 border-[#111] bg-white p-0 shadow-[4px_4px_0_#111]">
          {EXPERIENCE.map((job) => (
            <li key={job.company} className="flex flex-wrap items-start gap-x-6 gap-y-3 px-5 pb-1.5 pt-4">
              <div className="shrink-0 basis-[200px]">
                <p
                  className="inline-block rounded-[10px] border-2 border-[#111] px-3 py-0.5 font-heading text-[28px] font-bold text-[#569AEB] shadow-[3px_3px_0_#111]"
                  style={{ rotate: job.tilt }}
                >
                  {job.stat}
                </p>
                <p className="mt-2 text-xs leading-[1.4] text-charcoal">{job.statLabel}</p>
              </div>

              <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {/* Logo sticker, tilted against the stat so the pair looks hand placed. */}
                  <span className="flex size-12 items-center justify-center overflow-hidden rounded-[10px] border-2 border-[#111] bg-white shadow-[2px_2px_0_#111]" style={{ rotate: "3deg" }}>
                    <img src={`${basePath}/${job.logo}`} alt="" className={`${job.logoSize} object-contain`} />
                  </span>
                  <h3 className="font-heading text-[19px] font-bold">{job.company}</h3>
                  <span className="text-xs text-charcoal">Product Designer · {job.dates}</span>
                </div>
                <p className="text-sm leading-[1.45]">{job.summary}</p>
                <p className="text-xs leading-[1.45] text-charcoal">{job.highlights}</p>
                <Link
                  href={`/projects/${job.slug}`}
                  className="inline-flex min-h-11 items-center self-start text-[13px] font-bold text-[#111] underline underline-offset-4 hover:text-[#569AEB]"
                >
                  Read case study →
                </Link>
              </div>
            </li>
          ))}
        </ul>

        {/* Earlier role: a plain line with no number or case study. Source: resume. */}
        <p className="mt-4 text-[13px] leading-relaxed">
          <strong>Earlier:</strong> UX/UI Designer at V.I.Global Partners, 2021 to 2022. Led research with counselors and students on spreadsheet workflows, then designed features for a client management system through usability testing.
        </p>
      </div>
    </section>
  );
}
