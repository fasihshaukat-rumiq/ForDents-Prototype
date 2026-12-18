// Sample media for the prototype. All photos are from Unsplash (free Unsplash License)
// and all clips from Pexels (free Pexels License). They are linked, not downloaded,
// and stand in until the brand shoot. Swap a source here and every page updates.

export type Media = {
  kind: "image" | "video";
  src: string;
  alt: string;
  credit: "Unsplash" | "Pexels" | "For Dents";
  /** Page on the source site, for licensing records. */
  page: string;
  /** Still frame shown until a clip plays (and as its first paint). */
  poster?: string;
};

const unsplash = (id: string, page: string, alt: string): Media => ({
  kind: "image",
  src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=75`,
  alt,
  credit: "Unsplash",
  page: `https://unsplash.com/photos/${page}`,
});

// 720p clips: about 40% of the 1080p weight, plenty for a hero that sits at most ~1280px wide.
const pexels = (id: number, fps: string, slug: string, alt: string, poster?: string): Media => ({
  kind: "video",
  src: `https://videos.pexels.com/video-files/${id}/${id}-hd_1280_720_${fps}.mp4`,
  poster,
  alt,
  credit: "Pexels",
  page: `https://www.pexels.com/video/${slug}-${id}/`,
});

// Our own images (generated for the prototype, served from /public/media).
const own = (path: string, alt: string): Media => ({ kind: "image", src: path, alt, credit: "For Dents", page: "" });

export const MEDIA = {
  // Starter Pack photos: one room, one camera angle, equipment added pack by pack.
  packEssential: own("/media/packs/essential.webp", "Bright dental operatory with one chair, delivery unit and autoclave"),
  packDigital: own("/media/packs/digital.webp", "The same operatory with an intraoral scanner cart and a chairside milling unit"),
  packFull: own("/media/packs/full-digital.webp", "The same operatory with a scanner, 3D printer and a CBCT imaging unit"),
  // Service tiles and final CTA: same clinic style (white, light oak, light grey floor, soft daylight).
  tileSpace: own("/media/tiles/space.webp", "Single-storey Florida medical plaza with a glass dental storefront and palm trees"),
  tileDesign: own("/media/tiles/design.webp", "Bright dental reception with a curved oak front desk and grey lounge chairs"),
  tileFinancing: own("/media/tiles/financing.webp", "A dentist in scrubs reviewing financing charts on a tablet with an advisor"),
  tileSoftware: own("/media/tiles/software.webp", "A dentist in scrubs using practice management software at a desk"),
  tileBooking: own("/media/tiles/booking.webp", "A phone showing a confirmed appointment in front of a bright reception"),
  tileAftercare: own("/media/tiles/aftercare.webp", "A service technician repairing the base of a dental chair"),
  tileShowroom: own("/media/tiles/showroom.webp", "A calm, bright operatory in the Orlando showroom"),
  // Photos
  operatory: unsplash("1629909613654-28e377c37b09", "e7MJLM5VGjY", "Bright modern dental operatory with a treatment chair"),
  operatoryDesk: unsplash("1704455306251-b4634215d98f", "Fdku_oMrDvk", "Dental operatory with chair, light and workstation"),
  operatoryRoom: unsplash("1704455306925-1401c3012117", "yJsMOVwazRU", "Treatment room fitted with modern dental equipment"),
  chair: unsplash("1598256989800-fe5f95da9787", "XJptUS8nbhs", "Dental chair with delivery unit in a clinical office"),
  xray: unsplash("1755526739866-c73f65b82f8e", "", "Dental X-ray displayed on a monitor in a clinic"),
  scan: unsplash("1600170311833-c2cf5280ce49", "", "Gloved hand pointing at a digital dental scan on a tablet"),
  milling: unsplash("1555085575-47bd89db1be4", "", "Dental milling machine"),
  building: unsplash("1764885415480-558e5631d371", "", "Modern medical building with a glass facade"),
  waiting: unsplash("1762625570087-6d98fca29531", "pxOQ-P97sA8", "Calm, modern clinic waiting room"),
  technician: unsplash("1760205622418-035b2f552845", "", "Technician working at a repair bench"),
  phone: unsplash("1551650975-87deedd944c3", "", "Hand holding a smartphone showing a dashboard"),
  tablet: unsplash("1758691463203-cce9d415b2b5", "", "Two clinicians reviewing plans on a tablet"),

  // Clips (muted loops)
  filmOperatory: pexels(6763242, "25fps", "video-of-a-dental-clinic", "Slow pan across a modern dental operatory", "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=70"),
  // Phone hero copy of filmOperatory, served from /public/media/hero: a 720×720 crop around the chair (the part a phone
  // shows), first 5.6s played forward then back for a seamless 11s loop, H.264, no audio, fast-start, ~1.4MB. The poster
  // is its first frame (~96KB), so the first paint is the same room as the film.
  // BRAND FILM SWAP: when the brand film lands, re-cut both files from it (same names, or change these two paths).
  filmOperatoryPhone: {
    kind: "video",
    src: "/media/hero/operatory-phone.mp4",
    poster: "/media/hero/operatory-phone-poster.jpg",
    alt: "Slow pan across a modern dental operatory",
    credit: "Pexels",
    page: "https://www.pexels.com/video/video-of-a-dental-clinic-6763242/",
  },
  filmOperatory2: pexels(6755020, "25fps", "close-up-shot-of-dental-equipments", "Dental chair and delivery unit in a bright room"),
  filmClinic: pexels(6070803, "24fps", "video-of-a-dental-clinic-room", "Sunlit dental clinic room"),
  filmHandpieces: pexels(5099642, "30fps", "dentist-setting-up-the-machine-to-start-working", "Clinician setting up handpieces on the delivery unit"),
  filmUnit: pexels(5356834, "25fps", "dental-equipment", "Close-up of a dental delivery unit"),
  filmTeam: pexels(5356404, "25fps", "female-dentist-and-assistant-working-with-patient", "Dentist and assistant at work in the operatory"),
} satisfies Record<string, Media>;

export type MediaKey = keyof typeof MEDIA;

/** Starter Pack → photo. */
export const PACK_MEDIA: Record<string, MediaKey> = {
  "pack-essential": "packEssential",
  "pack-digital": "packDigital",
  "pack-full": "packFull",
};
