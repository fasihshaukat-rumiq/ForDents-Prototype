// All copy and content for the homepage prototype.
// Prices, terms, addresses and partner details marked `sample` are illustrative until the business confirms them.

export type PlanItem = {
  id: string;
  group: Phase;
  name: string;
  note: string;
  desc?: string;
  price?: string;
};

/** Short names used under the phase path and meters. */
export const PHASE_SHORT: Record<string, string> = {
  Leasing: "Lease",
  "Interior design": "Design",
  Equipment: "Equipment",
  Financing: "Finance",
  Software: "Software",
  Marketing: "Marketing",
  "After-care": "After-care",
};

export const PHASES = [
  "Leasing",
  "Interior design",
  "Equipment",
  "Financing",
  "Software",
  "Marketing",
  "After-care",
] as const;
export type Phase = (typeof PHASES)[number];

export const PACKS: (PlanItem & { bestFor: string; core: string; min: number; max: number; items: string[]; lead: string })[] = [
  {
    id: "pack-essential",
    group: "Equipment",
    name: "Essential Starter Pack",
    note: "Core operatory setup for a new practice",
    bestFor: "First practice, 2 operatories",
    core: "Chairs, handpieces, X-ray",
    price: "$85k – $120k",
    min: 85000,
    max: 120000,
    lead: "6–8 weeks",
    items: ["2 dental chairs with delivery units", "Handpiece set", "Digital X-ray sensors", "Autoclave and sterilization", "Compressor and vacuum"],
  },
  {
    id: "pack-digital",
    group: "Equipment",
    name: "Digital Starter Pack",
    note: "Scanner, milling and furnace workflow",
    bestFor: "Same-day restorations",
    core: "Adds scanner, mill, furnace",
    price: "$140k – $190k",
    min: 140000,
    max: 190000,
    lead: "8–10 weeks",
    items: ["Everything in Essential", "Intraoral scanner", "Chairside milling unit", "Sintering furnace", "Design software and training"],
  },
  {
    id: "pack-full",
    group: "Equipment",
    name: "Full-Digital Starter Pack",
    note: "Adds imaging and 3D printing",
    bestFor: "Fully digital practice",
    core: "Adds CBCT and 3D printer",
    price: "$240k – $320k",
    min: 240000,
    max: 320000,
    lead: "10–12 weeks",
    items: ["Everything in Digital", "CBCT 3D imaging", "Dental 3D printer", "Wash and cure station", "Full digital workflow setup"],
  },
];

export const SERVICES: (PlanItem & { n: string; phase: string; partner: string; headline: string })[] = [
  {
    id: "lease",
    n: "01",
    group: "Leasing",
    phase: "Location & lease",
    headline: "Find and negotiate your space",
    name: "Free lease evaluation",
    desc: "Tenant-only dental real estate for startups, expansions, relocations and renewals.",
    partner: "Tenant representation",
    note: "Tenant representation · Florida",
  },
  {
    id: "design",
    n: "02",
    group: "Interior design",
    phase: "Design & build-out",
    headline: "Design a clinic patients remember",
    name: "Free floor-plan review",
    desc: "Ergonomic layouts, 3D floor plans and build-out guidance.",
    partner: "Interior design team",
    note: "3D floor plans and build-out guidance",
  },
  {
    id: "equipment",
    n: "03",
    group: "Equipment",
    phase: "Equipment",
    headline: "Equip every operatory",
    name: "Equipment consultation",
    desc: "Choose a Starter Pack or build your own from 14 clinical categories.",
    partner: "Equipment suppliers",
    note: "Digital, CAD/CAM and operatory equipment",
  },
  {
    id: "finance",
    n: "04",
    group: "Financing",
    phase: "Financing",
    headline: "Fund it with confidence",
    name: "Financing guidance",
    desc: "Startup, equipment, real estate and working-capital options explained.",
    partner: "Lending partners",
    note: "Startup, equipment and working-capital options",
  },
  {
    id: "software",
    n: "05",
    group: "Software",
    phase: "Software",
    headline: "Run it on one cloud system",
    name: "Software & membership setup",
    desc: "Cloud practice management software and in-house membership plans.",
    partner: "Cloud software partner",
    note: "Patient management, billing and membership plans",
  },
  {
    id: "marketing",
    n: "06",
    group: "Marketing",
    phase: "Marketing",
    headline: "Fill your schedule",
    name: "Practice growth audit",
    desc: "Brand, website, ads and social built around new-patient results.",
    partner: "Marketing team",
    note: "Privacy-first digital marketing",
  },
  {
    id: "warranty",
    n: "07",
    group: "After-care",
    phase: "Opening & after-care",
    headline: "Protect your equipment",
    name: "Extended warranty plan",
    desc: "Installation, staff training, US technicians and extended coverage.",
    partner: "For Dents",
    note: "Standard, Extended and Premium plans",
  },
];

export const ALL_ITEMS: PlanItem[] = [...PACKS, ...SERVICES];

export const STAGES = [
  {
    id: "opening",
    phases: ["Leasing", "Interior design", "Equipment", "Financing", "Software", "Marketing", "After-care"] as Phase[],
    label: "Opening",
    full: "Opening a new practice",
    title: "Opening a new practice",
    desc: "From lease to opening day in seven phases. Start with a free lease evaluation or a Starter Pack.",
    cta: "See my roadmap",
    href: "#roadmap",
  },
  {
    id: "acquiring",
    phases: ["Leasing", "Equipment", "Financing", "Software", "After-care"] as Phase[],
    label: "Acquiring",
    full: "Acquiring a practice",
    title: "Acquiring a practice",
    desc: "Lease review, equipment audit, upgrades and financing guidance for a practice you're buying.",
    cta: "See acquisition steps",
    href: "#roadmap",
  },
  {
    id: "expanding",
    phases: ["Leasing", "Interior design", "Equipment", "Financing", "Marketing"] as Phase[],
    label: "Expanding",
    full: "Expanding my practice",
    title: "Expanding your practice",
    desc: "Add operatories, go digital or open a second location, with one team handling all of it.",
    cta: "Compare Starter Packs",
    href: "#packs",
  },
  {
    id: "service",
    phases: ["After-care"] as Phase[],
    label: "Need service",
    full: "I need equipment service",
    title: "Equipment needs attention",
    desc: "Enter your ZIP for video triage, an on-site visit or handpiece pickup.",
    cta: "Get help now",
    href: "#aftercare",
  },
] as const;

export const PILLARS = [
  { n: "01", t: "Sales", d: "Dentist-led advice on the right setup" },
  { n: "02", t: "Installation", d: "Delivered and installed by our team" },
  { n: "03", t: "Training", d: "Your staff ready before opening day" },
  { n: "04", t: "Warranty", d: "US-based service and extended plans" },
];

export const COMPARE = [
  { k: "Vendors to coordinate", us: "One team, one contact", them: "6+ separate vendors" },
  { k: "Planning", us: "One roadmap across every phase", them: "Each vendor plans alone" },
  { k: "Quotes", us: "One combined request", them: "Separate forms and calls" },
  { k: "Equipment service", us: "US technicians + extended plans", them: "Manufacturer only" },
  { k: "Advice from", us: "Practicing dentists", them: "Sales reps" },
];

export const CLUSTERS = [
  { t: "Digital workflow", items: ["Intra-oral scanners", "Milling machines & resins", "Dental 3D printers", "Dental furnaces"] },
  { t: "Imaging", items: ["Dental X-ray", "CBCT"] },
  { t: "Chairs & operatory", items: ["Dental chairs", "Handpieces", "Scalers & polishers", "Portable dental units"] },
  { t: "Specialty & clinical", items: ["Implants", "Orthodontics", "Endometers", "Sealing machines"] },
];

export const ROUTES: { t: string; d: string; cta: string; sample?: boolean }[] = [
  { t: "Video triage", d: "Show a technician the problem on a video call.", cta: "Start triage" },
  { t: "On-site visit", d: "A technician comes to your practice.", cta: "Request a visit" },
  { t: "Handpiece pickup", d: "We collect, repair and return your handpieces.", cta: "Schedule pickup" },
  { t: "Call the service desk", d: "Talk to a person right away.", cta: "(407) 555-0142", sample: true },
];

export const LOCATIONS: { t: string; d: string; status: string; sample?: boolean }[] = [
  { t: "Florida", d: "Orlando showroom — see equipment in person.", status: "Launch market" },
  { t: "Georgia", d: "Local planning, delivery and service.", status: "Launch market" },
  { t: "North & South Carolina", d: "Local planning, delivery and service.", status: "Launch market" },
];

export const NAV = [
  { label: "Start a Practice", href: "#roadmap" },
  { label: "Equipment", href: "#packs" },
  { label: "Services", href: "#services" },
  { label: "After-care", href: "#aftercare" },
  { label: "Resources", href: "#resources" },
  { label: "About Dr. Sheryar Khan", href: "#about" },
];

/** Footer columns, shared by every variant. Every link points at a section that
    exists on each page (all variants use the same section ids). */
export const FOOTER_COLS: { t: string; l: { label: string; href: string }[] }[] = [
  {
    t: "Start",
    l: [
      { label: "Opening a practice", href: "#roadmap" },
      { label: "Acquiring a practice", href: "#roadmap" },
      { label: "Expanding", href: "#packs" },
      { label: "My Practice Plan", href: "#plan" },
    ],
  },
  {
    t: "Equipment",
    l: [
      { label: "Starter Packs", href: "#packs" },
      { label: "Compare packs", href: "#packs" },
      { label: "Orlando showroom", href: "#resources" },
    ],
  },
  {
    t: "Services",
    l: [
      { label: "Leasing", href: "#services" },
      { label: "Interior design", href: "#services" },
      { label: "Financing guidance", href: "#services" },
      { label: "Software & membership", href: "#services" },
      { label: "Marketing", href: "#services" },
    ],
  },
  {
    t: "After-care",
    l: [
      { label: "Request service", href: "#aftercare" },
      { label: "Video triage", href: "#aftercare" },
      { label: "Handpiece pickup", href: "#aftercare" },
    ],
  },
  {
    t: "For Dents",
    l: [
      { label: "About Dr. Sheryar Khan", href: "#about" },
      { label: "Referral program", href: "#faq" },
      { label: "FAQ", href: "#faq" },
      { label: "Contact", href: "#book" },
    ],
  },
];

export const WHO = ["Opening a new practice", "Acquiring a practice", "Expanding", "Need service"];

/* ---------- FAQ (from CONTENT-RESEARCH.md) ----------
   Answers only state what is sourced or already decided. Anything the owner
   must confirm is marked `sample`. */
export const FAQS: { q: string; a: string; sample?: boolean }[] = [
  {
    q: "How long does it take to open a dental practice?",
    a: "It depends on the space. Typical launch timelines put lease signing to occupancy at about 5–9 months for a build-out, equipment lead times at about 14–24 weeks and insurance credentialing at 90–180 days. We’ll map your own timeline on a planning call.",
  },
  {
    q: "Should I start from scratch or buy an existing practice?",
    a: "Both can work. A startup gives you full control of location and design. An acquisition comes with patients, but needs careful due diligence on collections, receivables and overhead, as the ADA advises. We support either path.",
  },
  {
    q: "What does a startup cost, and what do people underestimate?",
    a: "It depends on size, location and build-out. The most common mistake is underfunding working capital after spending on equipment and construction. We’ll help you plan a budget before you sign anything.",
  },
  {
    q: "Do I need financing approval before I sign a lease?",
    a: "Usually, yes. Startup guides, including the ADA’s, recommend a financing commitment before you negotiate a lease. Our financing guidance helps you compare options from our lending partners side by side.",
    sample: true,
  },
  {
    q: "Do you represent me or the landlord?",
    a: "You. Leasing is tenant-only: our real-estate partner represents dentists, not landlords. Tenant representation is usually paid by the landlord, so there’s typically no fee to you.",
    sample: true,
  },
  {
    q: "Which equipment should I buy now, and what can wait?",
    a: "Starter Packs cover what you need on day one, and we’ll flag what can wait until your schedule fills. You can try the equipment at our Orlando showroom first.",
  },
  {
    q: "What warranty and after-care come with my equipment?",
    a: "Every Starter Pack includes installation, training, warranty and US-based support. Extended plans add up to 3 years of parts and labor, next-business-day technician visits and loaner handpieces.",
    sample: true,
  },
  {
    q: "Can I see equipment before I buy?",
    a: "Yes. Visit our Orlando showroom to see and sit in the equipment. Open Monday to Friday, 9am to 5pm, and Saturdays by appointment.",
    sample: true,
  },
  {
    q: "Which states do you serve?",
    a: "Florida, Georgia, North Carolina and South Carolina at launch.",
    sample: true,
  },
  {
    q: "Can I keep my own contractor, lender or software?",
    a: "Use as much or as little of For Dents as you need. We coordinate with the contractor, lender and software you already use.",
    sample: true,
  },
  {
    q: "How does the referral program work?",
    a: "Refer a dentist, and your next purchase is 10% off when their first order ships, up to $5,000 per referral.",
    sample: true,
  },
  {
    q: "Are you dentists?",
    a: "Yes. For Dents is dentist-led and co-founded by Dr. Sheryar Khan, a practicing dentist who has been through the startup journey firsthand.",
    sample: true,
  },
];

/** Lead magnet shown beside the FAQ. */
export const CHECKLIST = {
  title: "Opening timeline checklist",
  desc: "Month by month, from 12 months out to opening day: lease, build-out, equipment orders, credentialing, hiring and launch.",
  cta: "Get the checklist",
  note: "Free PDF · 12 pages",
};

/** Monthly payment for a loan (standard amortization). */
export function monthlyPayment(amount: number, ratePct: number, years: number) {
  const r = ratePct / 100 / 12;
  const n = years * 12;
  return r === 0 ? amount / n : (amount * r) / (1 - Math.pow(1 + r, -n));
}

/** Sample financing assumptions for the calculator (to be replaced by partner terms). */
/** Sample finance assumptions. crownFee = average fee for one crown, used by the calculator's "covered by about N crowns a month" line. */
export const FINANCE_SAMPLE = { rate: 7.5, years: 10, deferMonths: 6, crownFee: 1100 };

/** After-care plans (prices per operatory). Shared by the Protect section on desktop and phones. */
export const AFTERCARE_PLANS: { name: string; price: string; desc: string; rows: string[]; featured?: boolean }[] = [
  {
    name: "Standard",
    price: "Included",
    desc: "With every Starter Pack.",
    rows: ["1 year parts and labor", "Installation and staff training", "US-based phone and video support"],
  },
  {
    name: "Extended",
    price: "$99 / month",
    desc: "Longer cover for busy practices.",
    rows: ["Everything in Standard", "3 years parts and labor", "Next-business-day technician visits"],
    featured: true,
  },
  {
    name: "Premium",
    price: "$189 / month",
    desc: "The most protection.",
    rows: ["Everything in Extended", "Loaner handpieces during repairs", "2 preventive maintenance visits a year"],
  },
];
