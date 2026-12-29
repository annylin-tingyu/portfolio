// The tags around the figure in the home hero: label, dot colour, and the card that opens on hover, tap or keyboard focus.
// Only facts already stated in the case studies, the resume or by Anny go here. Where each number comes from:
//   Restaurant tech: resume, Eatsy (booking rate 13% to 40%; no-shows 2-3% across ~8,000 reservations a month, the whole system, not one feature)
//   Rewards: resume, WishMobile CRM (3,000+ beauty professionals)
//   CRM: resume, WishMobile marketplace (revenue +27%, return visits +17%)
//   Startup experience: resume, Oh!Bot acquired by WishMobile (1,000+ stores and 100+ consumer brands are where the platform grew to)
//   Agentic design: AI event creation case study (30% fewer steps, 2x faster to the first suggestion)

export type Tip = { project: string; slug?: string; text: string };

/** A number shown under a card's text. It counts up each time the card opens. `from` is where the count starts (default 0); `to2` makes a range like "2 to 3". */
export type Stat = { from?: number; to: number; to2?: number; prefix?: string; suffix?: string; label: string };

export type HeroTag = {
  label: string;
  /** Colour of the dot inside the pill and in the card header. */
  bg: string;
  /** "count": the number in the pill rolls 1, 2, 3, then the plus pops in. */
  kind?: "count";
  tip: Tip;
  stats?: Stat[];
};

const AUTO = { project: "Automatic Table Assignment", slug: "auto-table-assignment" };
const CRM = { project: "CRM Marketplace", slug: "crm-marketplace" };
const EVENT = { project: "AI Event Creation", slug: "ai-event-planning" };

export const HERO_TAGS: HeroTag[] = [
  {
    label: "Restaurant tech",
    bg: "#FFD84D",
    tip: { ...AUTO, text: "I designed the assignment rules, state model and override flow for a staff-facing reservation system used by 30+ restaurants." },
    stats: [
      { from: 13, to: 40, suffix: "%", label: "diner booking rate, up from 13%" },
      { to: 2, to2: 3, suffix: "%", label: "no-show rate, ~8,000 reservations a month" },
    ],
  },
  {
    label: "3+ years",
    bg: "#FF9EC4",
    kind: "count",
    tip: { project: "3+ years", text: "3+ years designing B2B SaaS for business operations, from restaurant reservations to retail CRM. I design the rules beneath the screen first." },
  },
  {
    label: "Rewards",
    bg: "#8BE0E8",
    tip: { ...CRM, text: "Bundles, vouchers, account credit and earned points: one system running a skincare studio, a dry cleaner, a soft-serve shop and a gas station." },
    stats: [{ from: 1, to: 3, suffix: ",000+", label: "beauty professionals served by the CRM" }],
  },
  {
    label: "Startup experience",
    bg: "#FFD84D",
    tip: { project: "Oh!Bot to WishMobile", text: "I designed a CRM for beauty businesses at Oh!Bot. Its traction led WishMobile to acquire us." },
    stats: [
      { from: 1, to: 1, suffix: ",000+", label: "stores it later reached" },
      { to: 100, suffix: "+", label: "consumer brands" },
    ],
  },
  {
    label: "B2B SaaS",
    bg: "#9CCBFF",
    tip: { project: "B2B SaaS", text: "Software that small businesses run their day on, used by owners and frontline staff under pressure, with little room for error." },
  },
  {
    label: "CRM",
    bg: "#C3A6FF",
    tip: { ...CRM, text: "A commerce layer for businesses that sell online and serve in person." },
    stats: [
      { to: 27, prefix: "+", suffix: "%", label: "revenue from online sales and prepaid packages" },
      { to: 17, prefix: "+", suffix: "%", label: "customer return visits" },
    ],
  },
  {
    label: "Scheduling",
    bg: "#FFB27A",
    tip: { project: "Scheduling", text: "I designed appointment booking for beauty and wellness businesses, so planning appointments is left to the system and staff can focus on the business." },
  },
  {
    label: "Payments",
    bg: "#FF9EC4",
    tip: { project: "Payments", text: "Deposits that take a payment up front to hold a booking, with rules each business can configure, to protect them from no-shows." },
  },
  {
    label: "Agentic design",
    bg: "#7EE2B8",
    tip: { ...EVENT, text: "Ollie, an assistant inside Owting's group chat: the host shares an idea, or none, and it suggests events that can be created and shared without leaving the chat." },
    stats: [
      { to: 30, suffix: "%", label: "fewer steps to plan an outing" },
      { to: 2, suffix: "×", label: "faster to the first event suggestion" },
    ],
  },
];
