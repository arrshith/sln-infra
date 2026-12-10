export const company = {
  name: "SLN Infra",
  since: 2018,
  phones: [
    { label: "+91 80950 44474", href: "tel:+918095044474" },
    { label: "+91 70190 13461", href: "tel:+917019013461" },
  ],
  email: "sales@slninfra.com",
  address:
    "2nd floor, Ganesh Chambers, above City Union Bank, Vijaya Bank Colony, Dodda Banaswadi, Bengaluru, Karnataka 560043",
  map: "https://www.google.com/maps/search/?api=1&query=SLN+Infra+Builders+Dodda+Banaswadi+Bengaluru",
  socials: [
    { name: "Instagram", url: "https://www.instagram.com/sln_infra_official" },
    { name: "YouTube", url: "https://www.youtube.com/@SLN_INFRA_BUILDERS" },
  ],
};

/**
 * Every image in the content layer carries the dimensions of the file itself.
 * Layout can then size a frame from the picture's own proportions instead of
 * guessing at one — which is what previously chopped the roofline and the
 * ground off the elevation strip.
 */
export type MediaItem = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

/**
 * Where a community is in its life. SLN supplies this; it is deliberately
 * optional, because guessing that a sold-out project is "completed" — or that
 * one without a launch date is "upcoming" — would put invented facts in front
 * of buyers. Anything without a stage is simply not listed under one.
 */
export type ProjectStage = "completed" | "ongoing" | "upcoming";

export type Project = {
  slug: string;
  name: string;
  city: "Bengaluru" | "Hyderabad";
  location: string;
  category: string;
  /** The availability line shown to visitors, in SLN's own words. */
  status: string;
  /** The lifecycle stage the listing routes group by, as confirmed by SLN. */
  stage?: ProjectStage;
  headline: string;
  description: string;
  /** Approvals and registration, as the catalogue states them. */
  approvals?: string;
  /** The reasons to choose this community, each one traceable to a source. */
  highlights?: Highlight[];
  /** What every villa includes, set under the home theatre in the specification. */
  villa?: { features: string[] };
  /**
   * The home theatre, which leads the specification: a picture of the room and
   * one line on where it sits. Which plans have one comes from the
   * configurations whose label says "with home theatre".
   */
  homeTheatre?: { image: MediaItem; text: string };
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  /**
   * Full-bleed backdrop for the project page's hero, when it should differ
   * from `image` (which also feeds cards and share previews).
   */
  heroImage?: {
    src: string;
    alt: string;
    /** 1080 × 2160 portrait plate for phones and upright tablets. */
    mobileSrc?: string;
    /** Skip the parallax zoom: the plate is too small to enlarge cleanly. */
    still?: boolean;
  };
  /**
   * The view of this project that reads as a street elevation. Layouts that
   * place elevations side by side size each plate from these dimensions, so no
   * facade is ever cropped to fit a box it was never shot for.
   */
  elevation?: MediaItem;
  facts: { label: string; value: string }[];
  amenities: Amenity[];
  /**
   * Amenities grouped the way the catalogue presents them (outdoors, the
   * clubhouse). When present, the page renders these instead of `amenities`.
   */
  amenityGroups?: AmenityGroup[];
  /** Construction specification, grouped by trade. */
  specifications?: SpecGroup[];
  /**
   * Pictures grouped the way a buyer looks for them. Absent categories are
   * simply not offered — an empty "Interior" tab would promise photography
   * that does not exist.
   */
  galleries: GalleryCategory[];
  /** Homes available in this community, each with its own plan and figures. */
  configurations?: Configuration[];
  /** Starting price, in SLN's own words. Seeds the EMI calculator. */
  priceFrom?: Money;
  connectivity?: ConnectivityItem[];
  /** The neighbourhood in a paragraph, set above the connectivity lists. */
  locality?: string;
  /** SLN's illustrated connectivity map, set beside the lists. */
  connectivityMap?: MediaItem;
  /** The site address SLN publishes for visits. */
  address?: string;
  rera?: Rera;
  /** The master plan drawing: the authority for plot numbers. */
  masterPlan?: MediaItem;
  /**
   * An illustrated 3D view of the layout, shown in place of the drawing. Its
   * plot numbers are artwork, so the page links to the drawing for those.
   */
  masterPlanView?: MediaItem;
  /** Key points read off the master plan. */
  masterPlanNotes?: string[];
  /** Brochures, specification sheets, approvals. */
  documents?: DocumentRef[];
  /**
   * What an "explore" experience for this project can be built from. The viewer
   * takes the richest asset available and falls back through the list, so a real
   * model or panorama can be added later without touching the page.
   */
  immersive?: ImmersiveAsset[];
  seo?: Seo;
  source: string;
};

export type Highlight = { title: string; text: string };

export type AmenityGroup = {
  title: string;
  intro?: string;
  image?: MediaItem;
  items: Amenity[];
};

export type SpecGroup = { title: string; items: string[] };

/** An amenity as SLN describes it. Only the title is ever required. */
export type Amenity = {
  title: string;
  description?: string;
  image?: MediaItem;
};

export type GalleryCategoryId =
  | "exterior"
  | "interior"
  | "amenities"
  | "lifestyle";

export type GalleryCategory = {
  id: GalleryCategoryId;
  label: string;
  /** What kind of pictures these are: visualisations or photographs. */
  note?: string;
  items: MediaItem[];
};

/**
 * Money is the amount plus the words SLN uses for it, never a bare number we
 * might format into a claim they did not make. `display` always wins on screen;
 * `amount` exists only so the EMI calculator has somewhere to start.
 */
export type Money = {
  amount: number;
  display: string;
};

export type Configuration = {
  id: string;
  /** e.g. "4 BHK Triplex" */
  label: string;
  bedrooms?: number;
  /** e.g. "East facing" */
  facing?: string;
  /** Plot dimensions, e.g. "30′ × 50′" */
  plotSize?: string;
  /** Plot numbers this plan applies to, as printed in the catalogue. */
  plots?: string;
  builtUpArea?: string;
  /** Some catalogues quote super built-up rather than built-up area. */
  superBuiltUpArea?: string;
  plotArea?: string;
  priceFrom?: Money;
  floorPlan?: MediaItem;
  brochure?: DocumentRef;
};

export type DocumentRef = {
  label: string;
  href: string;
  kind: "pdf" | "image";
};

export type ConnectivityCategory =
  | "schools"
  | "hospitals"
  | "retail"
  | "transport"
  | "highways"
  | "business"
  | "other";

export type ConnectivityItem = {
  category: ConnectivityCategory;
  name: string;
  /** Kilometres, as measured and supplied by SLN. Never estimated here. */
  distanceKm?: number;
  travelTime?: string;
};

export type Rera = {
  number: string;
  authorityUrl?: string;
  certificate?: DocumentRef;
};

/**
 * The three kinds of immersive asset, richest first. Only `image` can be built
 * from what SLN has supplied so far; the other two are the extension points for
 * real assets, so adding them later is a data change rather than a rewrite.
 */
export type ImmersiveAsset =
  | {
      kind: "model";
      label: string;
      /** GLB/GLTF, Draco-compressed. */
      src: string;
      poster: MediaItem;
    }
  | {
      kind: "panorama";
      label: string;
      src: string;
      space: "interior" | "exterior";
      poster: MediaItem;
    }
  | {
      kind: "image";
      label: string;
      space: "interior" | "exterior";
      /** Drawn back to front, each layer moving at its own rate. */
      layers: MediaItem[];
    };

export type Seo = {
  title?: string;
  description?: string;
  focusKeyword?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
};

/** A 3D floor-plan sheet: every level of one plan, stacked, with its figures. */
function auraPlan(slug: string, width: number, height: number, what: string): MediaItem {
  return {
    src: `/images/projects/nidhi-aura/floorplan-${slug}.webp`,
    width,
    height,
    alt: `Floor plans, every level, for the ${what}`,
  };
}

function palmsPlan(slug: string, width: number, height: number, what: string): MediaItem {
  return {
    src: `/images/projects/nidhi-palms/floorplan-${slug}.webp`,
    width,
    height,
    alt: `Floor plans, every level, for the ${what}`,
  };
}

function palmsInterior(name: string, alt: string, caption: string): MediaItem {
  return {
    src: `/images/projects/nidhi-palms/interior-${name}.webp`,
    width: 1350,
    height: 1800,
    alt: `Photograph of a Nidhi Palms interior: ${alt.charAt(0).toLowerCase()}${alt.slice(1)}`,
    caption,
  };
}

/**
 * The rest of the specification, grouped as a buyer would ask about it. It
 * applies to every SLN community (confirmed by SLN), and sits beside
 * `featuredSpecs`, which carry the materials a buyer can see and touch.
 */
export const specGroups: SpecGroup[] = [
  {
    title: "Structure",
    items: [
      "Seismic Zone II compliant RCC framed structure",
      "100 mm and 150 mm solid block masonry walls",
    ],
  },
  {
    title: "Doors and windows",
    items: [
      "9 ft teak wood door frames",
      "Teak-finish engineered wooden shutters, polished",
      "ISI approved hardware, Godrej or equivalent locks",
    ],
  },
  {
    title: "Floors and finishes",
    items: [
      "Terrace in matt finish",
      "Anti-skid tiles on sit-outs and balconies",
      "Vitrified tile dado, 3 ft high, in the utility area",
    ],
  },
  {
    title: "Kitchen and utility",
    items: [
      "Electrical and plumbing points for a water purifier, washing machine, dishwasher and mixer",
      "External gas cylinder point with piping",
    ],
  },
  {
    title: "Electrical and power",
    items: [
      "Fire-resistant copper wiring and designer modular switches",
      "AC points in every bedroom, the living room and dining",
      "Full power backup for fans and lights",
    ],
  },
  {
    title: "Water and sanitation",
    items: [
      "Water supply through a primary water softener plant",
      "2 borewells and a hydropneumatic system",
      "25 rainwater harvesting pits",
      "Underground drainage connected to an STP",
    ],
  },
];

/**
 * "The hallmark of villa living" — the villa features page both catalogues
 * print (Palms p. 28, Aura p. 28). Individual plans vary; the floor plans are
 * the authority for any one home.
 */
const CATALOGUE_VILLA_FEATURES = [
  "3 & 4 bedrooms",
  "Living area with a separate dining hall",
  "2 family living areas, on the first and second floors",
  "Home theatre room, in select plans",
  "Terrace garden",
  "Car parking",
  "Provision for a lift",
  "Garden wrapping around three sides",
  "2 balconies, on the first and second floors",
];

// Source inventory and unresolved fields: docs/discovery.md.
export const projects: Project[] = [
  {
    // Source: client-supplied "Nidhi Aura" folder — SLN NIDHI AURA brochure
    // (60 pp.), floor plans (20 pp.), master plan, RERA certificate, renders.
    slug: "nidhi-aura",
    name: "SLN Nidhi Aura",
    city: "Bengaluru",
    location: "Varthur, Whitefield",
    category: "3 & 4 bedroom villas",
    status: "Enquire for availability",
    stage: "ongoing",
    headline: "Your dream home starts within.",
    description:
      "88 three- and four-bedroom villas across 5 acres in Varthur, East Bengaluru, with a 12,000 sq. ft. clubhouse, pool and parks. BMRDA approved and RERA registered.",
    approvals: "BMRDA approved · RERA registered",
    highlights: [
      {
        title: "A home theatre in every Premium plan",
        text: "Seven three- and four-bedroom plans in Premium and Standard versions, on 30′ × 30′, 30′ × 40′ and 30′ × 50′ plots. Every Premium plan has its own home theatre room.",
      },
      {
        title: "A 12,000 sq. ft. clubhouse",
        text: "Gym, yoga and meditation centre, steam room and sauna, snooker, table tennis, a games room, library, meeting room and party hall.",
      },
      {
        title: "Planned around green",
        text: "Two parks, sprawling lawns, a jogging track and paved pathways, with a pets park and a kids’ play area.",
      },
      {
        title: "Water, handled on site",
        text: "A primary water softener plant, two borewells, 25 rainwater harvesting pits, a water treatment plant and an STP.",
      },
      {
        title: "Vaastu-compliant homes",
        text: "Every villa is oriented as per Vaastu guidelines.",
      },
      {
        title: "Schools minutes away",
        text: "The Anekam School is 4 minutes away and The Green Garden School 5, with Whitefield Railway Station about 20.",
      },
    ],
    villa: { features: CATALOGUE_VILLA_FEATURES },
    image: "/images/projects/nidhi-aura/exterior-golden-hour.webp",
    // The same widened golden-hour plate as the home hero's Aura slide.
    heroImage: {
      src: "/images/nidhi-aura-hero.webp",
      // The widened plate is a sliver on an upright screen; the home hero's
      // portrait plate keeps the whole villa in frame there.
      mobileSrc: "/images/nidhi-aura-portrait.webp",
      alt: "Architectural visualisation of an SLN Nidhi Aura villa at golden hour — a slate-clad facade with glass balconies, timber soffits and warm wall lights, set behind a garden wall and tree line",
    },
    elevation: {
      src: "/images/aura-6.webp",
      width: 2400,
      height: 1660,
      alt: "Street elevation of SLN Nidhi Aura — a row of villas with stone-clad facades, planted forecourts and a shared street",
    },
    imageAlt:
      "Architectural visualisation of an SLN Nidhi Aura villa at golden hour — a slate-clad facade with glass balconies, timber soffits and warm wall lights",
    imageWidth: 1310,
    imageHeight: 1200,
    facts: [
      { label: "Community", value: "88 villas" },
      { label: "Land area", value: "5 acres" },
      { label: "Homes", value: "3 & 4 BHK" },
      { label: "Plots", value: "900 to 1,500 sq. ft." },
      { label: "Clubhouse", value: "12,000 sq. ft." },
      { label: "Starting price", value: "₹2.69 Cr* onwards" },
      { label: "Possession", value: "December 2027" },
    ],
    priceFrom: { amount: 26900000, display: "₹2.69 Cr*" },
    amenities: [],
    amenityGroups: [
      {
        title: "Outdoors",
        intro:
          "Open space runs through the plan: two parks and lawns, a jogging track, and a pool and court beside the clubhouse.",
        image: {
          src: "/images/projects/nidhi-aura/aerial.webp",
          width: 1818,
          height: 1341,
          alt: "Aerial visualisation of SLN Nidhi Aura, with rows of villas around the pool, multipurpose court and landscaped gardens",
        },
        items: [
          { title: "Swimming pool" },
          {
            title: "Kids’ play area",
            description:
              "Space for children to play, with seating close by for parents.",
          },
          {
            title: "Two parks",
            description:
              "Each styled differently, for a morning jog or an evening stroll.",
          },
          {
            title: "Jogging track",
            description: "A scenic track through the greenery.",
          },
          {
            title: "Multipurpose court",
            description: "Basketball, badminton or volleyball.",
          },
          {
            title: "Sprawling lawns",
            description: "Soft grass to sit back on.",
          },
          {
            title: "Paved pathways",
            description: "Shaded by the trees that line them.",
          },
          { title: "Pets park", description: "Open space for a game of fetch." },
          {
            title: "Seating areas",
            description: "Benches set among the green.",
          },
        ],
      },
      {
        title: "The clubhouse",
        intro:
          "12,000 sq. ft. of business, wellness and leisure under one roof, designed and maintained for everyday use.",
        items: [
          { title: "Gym", description: "A space to train and push your limits." },
          {
            title: "Yoga & meditation centre",
            description: "A calm, sunlit room for practice.",
          },
          {
            title: "Steam room & sauna",
            description: "Warmth after a workout or a swim.",
          },
          {
            title: "Snooker room",
            description: "The cue and the table, in a room of their own.",
          },
          {
            title: "Table tennis",
            description: "A fast, friendly game, any time of day.",
          },
          {
            title: "Games room",
            description: "Games for every age, and plenty of laughter.",
          },
          {
            title: "Library",
            description: "A quiet reading room.",
          },
          {
            title: "Meeting room",
            description: "Meet associates without leaving home.",
          },
          {
            title: "Party hall",
            description: "For milestone celebrations.",
          },
        ],
      },
    ],
    // Aura's door frames are 10 ft (confirmed by SLN, Dec 2026); the shared list says 9 ft, as in Palms.
    specifications: specGroups.map((g) => ({
      ...g,
      items: g.items.map((i) => i.replace("9 ft teak wood door frames", "10 ft teak wood door frames")),
    })),
    // Confirmed by SLN (Dec 2026): 1,500 sq. ft. comes only as the two plans
    // below — west-facing plots with a north-facing entrance — and 900 sq. ft.
    // only in the Premium plan. The catalogue's east-facing 1,500 sq. ft. plans
    // and the 900 sq. ft. Standard plan are not offered.
    configurations: [
      {
        id: "4bhk-premium-north-30x50",
        label: "4 BHK Premium with home theatre",
        bedrooms: 4,
        facing: "North-facing entrance",
        plotSize: "30′ × 50′",
        plots: "West-facing plots",
        plotArea: "1,500 sq. ft.",
        superBuiltUpArea: "3,595 sq. ft.",
        floorPlan: auraPlan("4bhk-premium-north-30x50", 1205, 1305, "4 BHK Premium north-facing villa on a 30′ × 50′ plot"),
      },
      {
        id: "3bhk-standard-north-30x50",
        label: "3 BHK Standard with home theatre",
        bedrooms: 3,
        facing: "North-facing entrance",
        plotSize: "30′ × 50′",
        plots: "West-facing plots",
        plotArea: "1,500 sq. ft.",
        superBuiltUpArea: "3,502 sq. ft.",
        floorPlan: auraPlan("3bhk-standard-north-30x50", 1199, 1312, "3 BHK Standard north-facing villa on a 30′ × 50′ plot"),
      },
      {
        id: "4bhk-premium-west-30x40",
        label: "4 BHK Premium with home theatre",
        bedrooms: 4,
        facing: "North-facing entrance",
        plotSize: "30′ × 40′",
        plots: "26 to 36, 58 to 62 & 64 to 72",
        plotArea: "1,200 sq. ft.",
        superBuiltUpArea: "3,040 sq. ft.",
        floorPlan: auraPlan("4bhk-premium-west-30x40", 1199, 1312, "4 BHK Premium villa with a north-facing entrance on a 30′ × 40′ plot"),
      },
      {
        id: "4bhk-standard-west-30x40",
        label: "4 BHK Standard",
        bedrooms: 4,
        facing: "North-facing entrance",
        plotSize: "30′ × 40′",
        plots: "26 to 36, 58 to 62 & 64 to 72",
        plotArea: "1,200 sq. ft.",
        superBuiltUpArea: "2,887 sq. ft.",
        floorPlan: auraPlan("4bhk-standard-west-30x40", 1199, 1312, "4 BHK Standard villa with a north-facing entrance on a 30′ × 40′ plot"),
      },
      {
        id: "4bhk-premium-east-30x40",
        label: "4 BHK Premium with home theatre",
        bedrooms: 4,
        facing: "East facing",
        plotSize: "30′ × 40′",
        plots: "13 to 23, 39 to 49 & 51 to 55",
        plotArea: "1,200 sq. ft.",
        superBuiltUpArea: "3,023 sq. ft.",
        floorPlan: auraPlan("4bhk-premium-east-30x40", 1199, 1312, "4 BHK Premium east-facing villa on a 30′ × 40′ plot"),
      },
      {
        id: "4bhk-standard-east-30x40",
        label: "4 BHK Standard",
        bedrooms: 4,
        facing: "East facing",
        plotSize: "30′ × 40′",
        plots: "13 to 23, 39 to 49 & 51 to 55",
        plotArea: "1,200 sq. ft.",
        superBuiltUpArea: "2,853 sq. ft.",
        floorPlan: auraPlan("4bhk-standard-east-30x40", 1199, 1312, "4 BHK Standard east-facing villa on a 30′ × 40′ plot"),
      },
      {
        id: "3bhk-premium-east-30x30",
        label: "3 BHK Premium with home theatre",
        bedrooms: 3,
        facing: "East facing",
        plotSize: "30′ × 30′",
        plots: "81 to 88",
        plotArea: "900 sq. ft.",
        superBuiltUpArea: "2,255 sq. ft.",
        floorPlan: auraPlan("3bhk-premium-east-30x30", 1199, 1312, "3 BHK Premium east-facing villa on a 30′ × 30′ plot"),
      },
    ],
    galleries: [
      {
        id: "exterior",
        label: "Exterior",
        note: "Architectural visualisations",
        items: [
          {
            src: "/images/aura-6.webp",
            width: 2400,
            height: 1660,
            alt: "Visualisation of the Nidhi Aura villa streetscape and landscaped front gardens",
            caption: "The streetscape",
          },
          {
            src: "/images/projects/nidhi-aura/exterior-golden-hour.webp",
            width: 1310,
            height: 1200,
            alt: "Visualisation of a Nidhi Aura villa at golden hour, with a slate-clad facade, glass balconies and warm wall lights",
            caption: "A villa at golden hour",
          },
          {
            src: "/images/projects/nidhi-aura/exterior-dusk-row.webp",
            width: 1672,
            height: 941,
            alt: "Visualisation of a row of Nidhi Aura villas at dusk, lit facades reflected in the wet street",
            caption: "The row at dusk",
          },
          {
            src: "/images/aura-5.webp",
            width: 2400,
            height: 1660,
            alt: "Visualisation of the Nidhi Aura villa facade, balconies and garden",
            caption: "A single villa, from the street",
          },
          {
            src: "/images/projects/nidhi-aura/aerial.webp",
            width: 1818,
            height: 1341,
            alt: "Aerial visualisation of SLN Nidhi Aura, with rows of villas around the pool, multipurpose court and landscaped gardens",
            caption: "The community from above",
          },
        ],
      },
    ],
    immersive: [
      {
        kind: "image",
        label: "Facade",
        space: "exterior",
        layers: [
          {
            src: "/images/aura-5.webp",
            width: 2400,
            height: 1660,
            alt: "Architectural visualisation of SLN Nidhi Aura, with a contemporary villa framed by palms and gardens",
          },
        ],
      },
      {
        kind: "image",
        label: "Streetscape",
        space: "exterior",
        layers: [
          {
            src: "/images/aura-6.webp",
            width: 2400,
            height: 1660,
            alt: "Street elevation of SLN Nidhi Aura — a row of villas with stone-clad facades, planted forecourts and a shared street",
          },
        ],
      },
    ],
    homeTheatre: {
      image: {
        src: "/images/projects/nidhi-aura/home-theatre.webp",
        width: 410,
        height: 275,
        alt: "Cutaway illustration of the second-floor home theatre in a Nidhi Aura Premium villa: six cream recliners in two rows facing a wall-mounted screen on a timber panel, with the stair hall beside it",
      },
      text: "A room of its own on the second floor, beside the family hall. In the 30′ × 50′ Premium plan it measures 24 ft × 11 ft.",
    },
    connectivityMap: {
      src: "/images/projects/nidhi-aura/connectivity-map.webp",
      width: 1536,
      height: 1024,
      alt: "SLN Nidhi Aura connectivity map: the site off Varthur, with nearby schools, hospitals, malls, IT parks and metro stations marked along the main roads",
    },
    locality:
      "An address on the vibrant stretch of East Bengaluru, with Whitefield, Sarjapur Road and the Outer Ring Road all close. Reputed schools, colleges and hospitals are nearby, and tech parks such as ITPL, EPIP Zone and Bellandur have made the area a hub for professionals.",
    connectivity: [
      { category: "highways", name: "Upcoming NH & STRR", travelTime: "15 mins" },
      { category: "transport", name: "Whitefield Railway Station", travelTime: "20 mins" },
      {
        category: "transport",
        name: "Varthur, Sarjapur (Marathahalli, Outer Ring Road)",
        travelTime: "20 mins",
      },
      { category: "transport", name: "Malur, Chikka Tirupathi", travelTime: "25 mins" },
      { category: "schools", name: "The Anekam School", travelTime: "4 mins" },
      { category: "schools", name: "The Green Garden School", travelTime: "5 mins" },
      { category: "schools", name: "The Prodigies International School", travelTime: "10 mins" },
      { category: "schools", name: "VedaVihaan The Global School", travelTime: "14 mins" },
      { category: "hospitals", name: "Sathya Sai Hospital", travelTime: "20 mins" },
      { category: "hospitals", name: "Vydehi Hospital", travelTime: "25 mins" },
      { category: "hospitals", name: "Manipal Hospital", travelTime: "30 mins" },
      { category: "hospitals", name: "Cloudnine Hospital", travelTime: "30 mins" },
      { category: "retail", name: "Nexus Whitefield", travelTime: "15 mins" },
      { category: "retail", name: "Nexus Shantiniketan", travelTime: "20 mins" },
      { category: "retail", name: "Phoenix Marketcity", travelTime: "30 mins" },
      { category: "retail", name: "VR Bengaluru", travelTime: "35 mins" },
      { category: "business", name: "Prestige Tech Forest", travelTime: "20 mins" },
      { category: "business", name: "ITPL", travelTime: "25 mins" },
      { category: "business", name: "Divyashree Technopark", travelTime: "28 mins" },
      { category: "business", name: "Kalyani Techpark", travelTime: "30 mins" },
    ],
    address:
      "Off Muthasandra Main Road, Kotur Village, Varthur, Bengaluru, Karnataka 560087",
    source:
      "Client-supplied Nidhi Aura catalogue; https://slninfra.com/properties/sln-nidhi-aura-property-for-sale-in-varthur-bangalore-5",
    rera: {
      number: "PRM/KA/RERA/1250/304/PR/060825/007973",
      authorityUrl: "https://rera.karnataka.gov.in/",
      certificate: {
        label: "RERA registration certificate (PDF)",
        href: "/documents/nidhi-aura-rera-certificate.pdf",
        kind: "pdf",
      },
    },
    masterPlan: {
      src: "/images/projects/nidhi-aura/master-plan.webp",
      width: 2361,
      height: 1776,
      alt: "SLN Nidhi Aura master plan: numbered villa plots along 9 m wide roads, with the clubhouse, pool area, multipurpose court, parks, kids’ play area, water treatment plant and STP",
      caption:
        "Plots of 900, 1,200 and 1,500 sq. ft. along 9 m wide internal roads.",
    },
    masterPlanView: {
      src: "/images/projects/nidhi-aura/master-plan-3d.webp",
      width: 1672,
      height: 941,
      alt: "Illustrated aerial view of the SLN Nidhi Aura layout: rows of villas along 9 m wide roads, three entry and exit points, the clubhouse, pool area and multipurpose court, three parks, a kids’ play area, the water treatment plant and STP",
    },
    masterPlanNotes: [
      "Three entry and exit points",
      "Clubhouse, pool area and multipurpose court",
      "Parks and a kids’ play area",
      "Water treatment plant and STP",
    ],
  },
  {
    // Source: client-supplied "Nidhi Palms" folder — SLN Nidhi Palms brochure
    // (50 pp.), floor plans, master plan, renders, clubhouse render, interior
    // photographs, RERA certificate.
    slug: "nidhi-palms",
    name: "SLN Nidhi Palms",
    city: "Bengaluru",
    location: "Budigere Cross",
    category: "3 & 4 bedroom villas",
    status: "Enquire for availability",
    stage: "ongoing",
    headline: "81 villas. 46% open space & green landscapes.",
    description:
      "81 three- and four-bedroom villas across 5 acres off Budigere Cross Road, Bengaluru, with a 12,500 sq. ft. clubhouse, pool and two parks. BDA-approved A-khata plots, RERA registered.",
    approvals: "BDA approved “A” khata · RERA registered",
    highlights: [
      {
        title: "Parks and open lawns",
        text: "Two parks, sprawling lawns, a gazebo, a pets park and tree-shaded paved pathways.",
      },
      {
        title: "A 12,500 sq. ft. clubhouse",
        text: "Gym, yoga and meditation centre, steam room and sauna, snooker, table tennis, a games room, library, meeting room and party hall.",
      },
      {
        title: "100% plot ownership",
        text: "You own the plot your villa is built on, not just the villa, with all the legal rights that come with the land.",
      },
      {
        title: "BDA-approved “A” khata",
        text: "Approved by the BDA, with an “A” khata, and registered with Karnataka RERA.",
      },
      {
        title: "Vaastu-compliant homes",
        text: "Every villa is oriented as per Vaastu guidelines.",
      },
      {
        title: "On the main road",
        text: "New Baldwin International School is 4 minutes away, Whitefield Metro about 20, and the International Airport about 40.",
      },
    ],
    villa: { features: CATALOGUE_VILLA_FEATURES },
    image: "/images/nidhi-palms.webp",
    heroImage: {
      // A 1080 × 810 photograph on the right of a 2.6:1 plate, extended left
      // with its own garden strip, softened as if out of focus, so it fills
      // the hero at near-native size.
      src: "/images/nidhi-palms-street.webp",
      still: true,
      alt: "SLN Nidhi Palms villa 45 in evening light: a stone-clad facade with wrought-iron balconies, warm wall lights and a timber door, behind a planted garden wall",
    },
    elevation: {
      src: "/images/nidhi-palms.webp",
      width: 2400,
      height: 1644,
      alt: "Street elevation of an SLN Nidhi Palms villa at dusk, its stone facade and planted balconies lit from within",
    },
    imageAlt:
      "Architectural visualisation of an SLN Nidhi Palms villa with a stone facade, planted balconies and a flowering tree",
    imageWidth: 2400,
    imageHeight: 1644,
    facts: [
      { label: "Community", value: "81 villas" },
      { label: "Land area", value: "5 acres" },
      { label: "Plots", value: "600 to 1,500 sq. ft." },
      { label: "Clubhouse", value: "12,500 sq. ft." },
      { label: "Starting price", value: "₹3.4 Cr*" },
      { label: "600 sq. ft. villas", value: "From ₹2.02 Cr*" },
      { label: "Possession", value: "March 2027" },
    ],
    priceFrom: { amount: 34000000, display: "₹3.4 Cr*" },
    amenities: [],
    amenityGroups: [
      {
        title: "The clubhouse",
        intro:
          "12,500 sq. ft. of indoor amenities for business, leisure and health, maintained to a high standard.",
        image: {
          src: "/images/projects/nidhi-palms/clubhouse.webp",
          width: 1515,
          height: 1038,
          alt: "Visualisation of the SLN Nidhi Palms clubhouse, a three-storey building with a double-height glazed entrance and a rooftop pergola",
        },
        items: [
          {
            title: "Gym",
            description: "The equipment for daily fitness, on the premises.",
          },
          {
            title: "Yoga & meditation centre",
            description: "A quiet room for all-round health.",
          },
          {
            title: "Steam room & sauna",
            description: "To unwind after a workout or a swim.",
          },
          {
            title: "Snooker room",
            description: "A game of snooker at the end of the day.",
          },
          {
            title: "Table tennis",
            description: "Match wits with your opponent across the table.",
          },
          {
            title: "Games room",
            description: "Board games for children and adults alike.",
          },
          {
            title: "Library",
            description: "A favourite book, without interruption.",
          },
          {
            title: "Meeting room",
            description: "Meet associates right at home.",
          },
          {
            title: "Party hall",
            description: "A spacious hall for an evening with friends.",
          },
        ],
      },
      {
        title: "Outdoors",
        intro:
          "Open spaces with something for every age, from a kids’ play area to a pets park.",
        items: [
          { title: "Swimming pool" },
          {
            title: "Two parks",
            description:
              "Each styled differently, for a morning jog or an evening stroll.",
          },
          {
            title: "Kids’ play area",
            description: "Room to play, within sight of the seating.",
          },
          {
            title: "Multipurpose court",
            description: "Basketball, badminton or volleyball.",
          },
          {
            title: "Gazebo",
            description: "Evening breeze, with friends and neighbours.",
          },
          {
            title: "Sprawling lawns",
            description: "Soft grass to sit back on.",
          },
          {
            title: "Paved pathways",
            description: "Shaded by the trees that flank them.",
          },
          { title: "Pets park", description: "Open space for a game of fetch." },
          {
            title: "Seating areas",
            description: "Benches set among the green.",
          },
        ],
      },
    ],
    specifications: specGroups,
    configurations: [
      {
        id: "4bhk-north-30x50",
        label: "4 BHK with home theatre",
        bedrooms: 4,
        facing: "North facing",
        plotSize: "30′ × 50′ (approx.)",
        plots: "11 to 19",
        plotArea: "1,500 sq. ft.",
        builtUpArea: "3,623 sq. ft.",
        floorPlan: palmsPlan("4bhk-north-30x50", 1199, 1312, "4 BHK north-facing villa on a 30′ × 50′ plot"),
      },
      {
        id: "4bhk-east-30x50",
        label: "4 BHK with home theatre",
        bedrooms: 4,
        facing: "East facing",
        plotSize: "30′ × 50′",
        plots: "22 to 39, 74 to 81",
        plotArea: "1,500 sq. ft.",
        builtUpArea: "3,610 sq. ft.",
        floorPlan: palmsPlan("4bhk-east-30x50", 1199, 1312, "4 BHK east-facing villa on a 30′ × 50′ plot"),
      },
      {
        id: "4bhk-north-30x40",
        label: "4 BHK with home theatre",
        bedrooms: 4,
        facing: "North facing",
        plotSize: "30′ × 40′",
        plots: "42 to 59",
        plotArea: "1,200 sq. ft.",
        builtUpArea: "2,980 sq. ft.",
        floorPlan: palmsPlan("4bhk-north-30x40", 1199, 1312, "4 BHK north-facing villa on a 30′ × 40′ plot"),
      },
      {
        id: "4bhk-east-30x40",
        label: "4 BHK with home theatre",
        bedrooms: 4,
        facing: "East facing",
        plotSize: "30′ × 40′",
        plots: "61, 62 & 63",
        plotArea: "1,200 sq. ft.",
        builtUpArea: "2,947 sq. ft.",
        floorPlan: palmsPlan("4bhk-east-30x40", 1199, 1312, "4 BHK east-facing villa on a 30′ × 40′ plot"),
      },
      {
        id: "3bhk-east-20x30",
        label: "3 BHK",
        bedrooms: 3,
        facing: "East facing",
        plotSize: "20′ × 30′",
        plots: "64 to 73",
        plotArea: "600 sq. ft.",
        priceFrom: { amount: 20200000, display: "₹2.02 Cr*" },
        builtUpArea: "1,974 sq. ft.",
        floorPlan: palmsPlan("3bhk-east-20x30", 1199, 1312, "3 BHK east-facing villa on a 20′ × 30′ plot, with stilt parking"),
      },
    ],
    galleries: [
      {
        id: "exterior",
        label: "Exterior",
        note: "Architectural visualisations",
        items: [
          {
            src: "/images/projects/nidhi-palms/exterior-night-row.webp",
            width: 2400,
            height: 1350,
            alt: "Visualisation of a row of SLN Nidhi Palms villas at night, textured stone panels lit by wall lights above the car porches",
            caption: "The villa row at night",
          },
          {
            src: "/images/projects/nidhi-palms/exterior-evening.webp",
            width: 1448,
            height: 1086,
            alt: "Visualisation of a single Nidhi Palms villa in warm evening light, with a carved stone panel and a recessed timber-lined balcony",
            caption: "A villa in evening light",
          },
          {
            src: "/images/projects/nidhi-palms/exterior-dusk-row.webp",
            width: 1672,
            height: 941,
            alt: "Visualisation of three Nidhi Palms villas at dusk, warmly lit from within",
            caption: "Three villas at dusk",
          },
          {
            src: "/images/projects/nidhi-palms/exterior-day-row.webp",
            width: 2400,
            height: 1350,
            alt: "Daytime visualisation of the Nidhi Palms villa row, with stone-panelled facades and planted forecourts",
            caption: "The same row by day",
          },
          {
            src: "/images/projects/nidhi-palms/exterior-single-dusk.webp",
            width: 2400,
            height: 1350,
            alt: "Visualisation of a single Nidhi Palms villa at dusk behind a planted boundary wall",
            caption: "From across the street",
          },
        ],
      },
      {
        id: "interior",
        label: "Interior",
        note: "Interior photographs. Furniture, lighting and décor are not part of the listed specification.",
        items: [
          palmsInterior("living", "Living room with a ring chandelier, deep green armchairs and full-height curtains", "Living room"),
          palmsInterior("lounge", "Lounge with marble flooring, a black leather sofa and a balcony door", "Lounge"),
          palmsInterior("dining", "Dining area with a marble-topped table beside the open kitchen", "Dining"),
          palmsInterior("kitchen", "Modular kitchen with handleless cabinets and a marble-look backsplash", "Kitchen"),
          palmsInterior("sitting", "Sitting area with two tan lounge chairs under a cove-lit ceiling", "Sitting area"),
          palmsInterior("bedroom-1", "Bedroom with wooden flooring, a padded headboard wall and Roman blinds", "Bedroom"),
          palmsInterior("bedroom-2", "Bedroom with a textured feature wall and bedside lamps", "Bedroom"),
          palmsInterior("bedroom-3", "Bedroom with patterned wallpaper and a recessed ceiling", "Bedroom"),
        ],
      },
      {
        id: "amenities",
        label: "Clubhouse",
        note: "Architectural visualisation",
        items: [
          {
            src: "/images/projects/nidhi-palms/clubhouse.webp",
            width: 1515,
            height: 1038,
            alt: "Visualisation of the SLN Nidhi Palms clubhouse, a three-storey building with a double-height glazed entrance and a rooftop pergola",
            caption: "The clubhouse",
          },
        ],
      },
    ],
    immersive: [
      {
        kind: "image",
        label: "Facade",
        space: "exterior",
        layers: [
          {
            src: "/images/nidhi-palms.webp",
            width: 2400,
            height: 1644,
            alt: "Architectural visualisation of an SLN Nidhi Palms villa with a stone facade, planted balconies and a flowering tree",
          },
        ],
      },
      {
        kind: "image",
        label: "Streetscape",
        space: "exterior",
        layers: [
          {
            src: "/images/projects/nidhi-palms/exterior-night-row.webp",
            width: 2400,
            height: 1350,
            alt: "Visualisation of a row of SLN Nidhi Palms villas at night, textured stone panels lit by wall lights above the car porches",
          },
        ],
      },
    ],
    homeTheatre: {
      image: {
        src: "/images/projects/nidhi-palms/home-theatre.webp",
        width: 410,
        height: 280,
        alt: "Cutaway illustration of the second-floor home theatre in a Nidhi Palms villa: six cream recliners facing a wall-mounted screen on a timber panel, with a sit-out and the stair hall beside it",
      },
      text: "A room of its own on the second floor, beside the family lounge. In the east-facing 30′ × 50′ plan it measures 24 ft × 14 ft.",
    },
    connectivityMap: {
      src: "/images/projects/nidhi-palms/connectivity-map.webp",
      width: 1536,
      height: 1024,
      alt: "SLN Nidhi Palms connectivity map: the site off Budigere Cross, with the airport, schools, hospitals, malls, IT parks and metro stations marked along the main roads",
    },
    locality:
      "A prized locality midway between North and East Bengaluru, and a promising destination for commercial, residential and infrastructure growth. Top-tier schools, colleges and healthcare are close by, and tech parks in ITPL, Whitefield and Hebbal are within reach.",
    connectivity: [
      { category: "transport", name: "KR Puram Railway Station", travelTime: "20 mins" },
      { category: "transport", name: "Whitefield Metro Station", travelTime: "20 mins" },
      { category: "transport", name: "ITPL", travelTime: "30 mins" },
      { category: "transport", name: "International Airport", travelTime: "40 mins" },
      { category: "schools", name: "New Baldwin International", travelTime: "4 mins" },
      { category: "schools", name: "Brilliant National School", travelTime: "5 mins" },
      { category: "schools", name: "Silver Oak School", travelTime: "10 mins" },
      { category: "schools", name: "NPS ITPL", travelTime: "15 mins" },
      { category: "hospitals", name: "Sri Narayan Super Speciality Hospital", travelTime: "15 mins" },
      { category: "hospitals", name: "Manipal Hospital", travelTime: "20 mins" },
      { category: "hospitals", name: "Sathya Sai Super Speciality Hospital", travelTime: "25 mins" },
      { category: "hospitals", name: "Vydehi Hospital", travelTime: "30 mins" },
      { category: "retail", name: "Orion Uptown Mall", travelTime: "10 mins" },
      { category: "retail", name: "Decathlon", travelTime: "10 mins" },
      { category: "retail", name: "ITPL Mall", travelTime: "25 mins" },
      { category: "retail", name: "Nexus Shantiniketan", travelTime: "25 mins" },
      { category: "retail", name: "Phoenix Marketcity", travelTime: "30 mins" },
      { category: "business", name: "Beary & Global", travelTime: "10 mins" },
      { category: "business", name: "KIADB Aerospace Park SEZ", travelTime: "25 mins" },
      { category: "business", name: "RMZ Infinity", travelTime: "25 mins" },
    ],
    address:
      "Shivagiri Nagar, Budigere Cross Road, Bengaluru, Karnataka 560049",
    rera: {
      number: "PRM/KA/RERA/1251/446/PR/281223/006513",
      authorityUrl: "https://rera.karnataka.gov.in/",
      certificate: {
        label: "RERA registration certificate (PDF)",
        href: "/documents/nidhi-palms-rera-certificate.pdf",
        kind: "pdf",
      },
    },
    masterPlan: {
      src: "/images/projects/nidhi-palms/master-plan.webp",
      width: 2078,
      height: 1359,
      alt: "SLN Nidhi Palms master plan: numbered villa plots along 9.14 m wide roads, with parks, kids’ play area, multipurpose court, swimming pool, public utilities and the clubhouse",
      caption:
        "Plots of 600, 1,200 and 1,500 sq. ft., with the amenities set together along one side.",
    },
    masterPlanView: {
      src: "/images/projects/nidhi-palms/master-plan-3d.webp",
      width: 1672,
      height: 941,
      alt: "Illustrated aerial view of the SLN Nidhi Palms layout: rows of villas along 9.14 m wide roads beside the main road, with two parks, a kids’ play area, multipurpose court, swimming pool, public utilities and the clubhouse along one side",
    },
    masterPlanNotes: [
      "81 villas across 5 acres, on the main road",
      "Two parks, kids’ play area and multipurpose court",
      "Swimming pool and clubhouse",
    ],
    source: "Client-supplied Nidhi Palms catalogue; https://slninfra.com/",
  },
  {
    slug: "sundaram-palms",
    name: "SLN Sundaram Palms",
    city: "Hyderabad",
    location: "Bongloor",
    category: "4 bedroom villas",
    status: "Enquire for availability",
    stage: "completed",
    headline: "A little more space. A little closer together.",
    description:
      "A two-acre villa community for just 40 families in Bongloor, Hyderabad. Generous four-bedroom layouts, premium finishes and a green setting create space for both privacy and a sense of belonging.",
    image: "/images/sundaram-palms.webp",
    elevation: {
      src: "/images/sundaram-palms.webp",
      width: 2400,
      height: 1623,
      alt: "Street elevation of an SLN Sundaram Palms villa, its stone-clad upper floor framed by mature trees",
    },
    imageAlt:
      "Architectural visualisation of an SLN Sundaram Palms villa with a textured stone facade and generous balconies",
    imageWidth: 2400,
    imageHeight: 1623,
    facts: [
      { label: "Community", value: "40 villas" },
      { label: "Land area", value: "2 acres" },
      { label: "Homes", value: "4 bedrooms" },
      { label: "Location", value: "Bongloor, Hyderabad" },
    ],
    amenities: [
      { title: "Spacious layouts" },
      { title: "Premium finishes" },
      { title: "Branded specifications" },
      { title: "Green surroundings" },
    ],
    galleries: [
      {
        id: "exterior",
        label: "Exterior",
        items: [
          {
            src: "/images/projects/sundaram-palms/villa-dusk.webp",
            width: 1254,
            height: 1254,
            alt: "An SLN Sundaram Palms villa at dusk, its dark stone-clad upper floor framed in white, with lit balconies, palms and a car in the porch",
            caption: "A villa at dusk",
          },
          {
            src: "/images/projects/sundaram-palms/street-night.webp",
            width: 1672,
            height: 941,
            alt: "A row of SLN Sundaram Palms villas along a tree-lined street at night, their facades lit warm against a deep blue sky",
            caption: "The street after dark",
          },
        ],
      },
    ],
    immersive: [
      {
        kind: "image",
        label: "Facade",
        space: "exterior",
        layers: [
          {
            src: "/images/sundaram-palms.webp",
            width: 2400,
            height: 1623,
            alt: "Architectural visualisation of an SLN Sundaram Palms villa with a textured stone facade and generous balconies",
          },
        ],
      },
      {
        kind: "image",
        label: "Streetscape",
        space: "exterior",
        layers: [
          {
            src: "/images/sundaram-palms.webp",
            width: 2400,
            height: 1623,
            alt: "Street elevation of an SLN Sundaram Palms villa, its stone-clad upper floor framed by mature trees",
          },
        ],
      },
    ],
    source: "https://slninfra.com/",
  },
  {
    slug: "palazzo",
    name: "SLN Palazzo",
    city: "Bengaluru",
    location: "Varthur, Whitefield",
    category: "4 bedroom triplex villas",
    status: "Enquire for availability",
    stage: "completed",
    headline: "Three levels of considered living.",
    description:
      "A community of 52 triplex villas in Varthur, Whitefield. Expansive interiors and thoughtfully planned shared spaces bring together the convenience of the city and the comforts of villa living.",
    image: "/images/palazzo.webp",
    elevation: {
      src: "/images/palazzo.webp",
      width: 1280,
      height: 720,
      alt: "Street elevation of SLN Palazzo — triplex villas with planted terraces, stone and timber finishes",
    },
    imageAlt:
      "Architectural visualisation of SLN Palazzo triplex villas with planted terraces and stone and timber finishes",
    imageWidth: 1280,
    imageHeight: 720,
    facts: [
      { label: "Community", value: "52 villas" },
      { label: "Homes", value: "4 bedroom triplex" },
      { label: "Location", value: "Varthur, Whitefield, Bengaluru" },
      { label: "Availability", value: "Enquire for availability" },
    ],
    amenities: [
      { title: "Clubhouse" },
      { title: "Fitness centre" },
      { title: "Children’s play area" },
      { title: "Community hall" },
      { title: "Landscaped gardens" },
    ],
    galleries: [],
    immersive: [
      {
        kind: "image",
        label: "Facade",
        space: "exterior",
        layers: [
          {
            src: "/images/palazzo.webp",
            width: 1280,
            height: 720,
            alt: "Architectural visualisation of SLN Palazzo triplex villas with planted terraces and stone and timber finishes",
          },
        ],
      },
    ],
    source:
      "https://www.slninfra.com/properties/sln-palazzo-property-for-sale-in-whitefield-bangalore-3",
  },
  {
    slug: "vogue",
    name: "SLN Vogue",
    city: "Bengaluru",
    location: "Varthur, Whitefield",
    category: "4 bedroom villas",
    status: "Enquire for availability",
    stage: "completed",
    headline: "Everyday life, with a resort sensibility.",
    description:
      "Set across 3.7 acres in Varthur, Whitefield, SLN Vogue brings together 58 villas with spacious layouts and refined finishes. An 8,000 sq. ft. clubhouse anchors the community, with spaces for fitness, leisure and gathering.",
    image: "/images/vogue.webp",
    elevation: {
      src: "/images/vogue.webp",
      width: 1024,
      height: 1536,
      alt: "Street elevation of an SLN Vogue villa at dusk, with ochre columns, dark stone and warmly lit windows",
    },
    imageAlt:
      "Developer-supplied visualisation of a contemporary SLN Vogue villa at dusk",
    imageWidth: 1024,
    imageHeight: 1536,
    facts: [
      { label: "Community", value: "58 villas" },
      { label: "Land area", value: "3.7 acres" },
      { label: "Homes", value: "4 bedrooms" },
      { label: "Clubhouse", value: "8,000 sq. ft." },
    ],
    amenities: [
      { title: "Clubhouse" },
      { title: "Fitness spaces" },
      { title: "Leisure and gathering spaces" },
      { title: "Gated community" },
    ],
    galleries: [],
    immersive: [
      {
        kind: "image",
        label: "Facade",
        space: "exterior",
        layers: [
          {
            src: "/images/vogue.webp",
            width: 1024,
            height: 1536,
            alt: "Developer-supplied visualisation of a contemporary SLN Vogue villa at dusk",
          },
        ],
      },
      {
        kind: "image",
        label: "Streetscape",
        space: "exterior",
        layers: [
          {
            src: "/images/vogue.webp",
            width: 1024,
            height: 1536,
            alt: "Street elevation of an SLN Vogue villa at dusk, with ochre columns, dark stone and warmly lit windows",
          },
        ],
      },
    ],
    source: "https://slninfra.com/",
  },
  {
    slug: "sln-villas",
    name: "Upcoming project",
    city: "Bengaluru",
    location: "Soukya Road, Whitefield",
    category: "4 & 5 bedroom villas",
    status: "Enquire for details",
    stage: "upcoming",
    headline: "A new chapter, on Soukya Road.",
    description:
      "A villa development on Soukya Road, Whitefield, planned for modern living with connections to Bengaluru’s IT hubs and key city destinations. Speak with our team for the latest project information.",
    image: "/images/sln-villas.webp",
    imageAlt:
      "Developer-supplied aerial concept visualisation for an upcoming SLN villa development at night",
    imageWidth: 1535,
    imageHeight: 1024,
    facts: [
      { label: "Homes", value: "4 & 5 bedrooms" },
      { label: "Location", value: "Soukya Road, Whitefield, Bangalore" },
      { label: "Stage", value: "Upcoming" },
    ],
    amenities: [],
    galleries: [],
    immersive: [
      {
        kind: "image",
        label: "Facade",
        space: "exterior",
        layers: [
          {
            src: "/images/sln-villas.webp",
            width: 1535,
            height: 1024,
            alt: "Developer-supplied aerial concept visualisation for an upcoming SLN villa development at night",
          },
        ],
      },
    ],
    source: "https://slninfra.com/",
  },
];

/** SLN's own About copy (supplied Dec 2026), lightly normalised to site style. */
export const principles = [
  {
    title: "Our vision",
    text: "To create spaces where you can slow down, reconnect with nature, enjoy the comforts of modern living, and feel confident about the future. Every community we develop is designed with a purpose: to offer a lifestyle that feels meaningful today and remains valuable for generations to come.",
  },
  {
    title: "Nature, luxury and life beyond ordinary",
    text: "Surrounded by lush greenery, luxurious spaces and 20+ thoughtfully curated amenities, our villa communities bring together the beauty of nature and the comfort of modern living. Experience luxury that feels like home.",
  },
  {
    title: "A land of your own. A future of your own.",
    text: "Owning a villa and 100% of your plot gives you the opportunity to build lasting value, enjoy greater ownership confidence and create an asset that can be cherished for generations.",
  },
];

/**
 * Specifications common to every SLN community (confirmed by SLN, Dec 2026).
 * The five featured ones are the materials a buyer can see and touch, each
 * photographed in a finished SLN villa. Wording follows SLN's brochure; where
 * the brochure and SLN's own list differ (African teak, Kohler), SLN's list
 * wins.
 */
export type FeaturedSpec = {
  id: string;
  material: string;
  title: string;
  detail: string;
  image: MediaItem;
};

export const featuredSpecs: FeaturedSpec[] = [
  {
    id: "marble",
    material: "Imported Italian marble",
    title: "Italian marble underfoot",
    detail:
      "Imported Italian marble runs through the living room, dining area and kitchen. It is the first thing you feel when you walk in.",
    image: {
      src: "/images/about/kitchen.webp",
      width: 1120,
      height: 1500,
      alt: "A finished SLN villa kitchen with imported Italian marble flooring, white marble-look countertops, bronze cabinets and under-cabinet lighting",
    },
  },
  {
    id: "door",
    material: "African teakwood main door",
    title: "An African teakwood main door",
    detail:
      "The entrance is an African teakwood door in a teak frame, secured with a Godrej digital lock.",
    image: {
      src: "/images/about/main-door.webp",
      width: 1200,
      height: 1600,
      alt: "The African teakwood main door of an SLN villa with a Godrej digital lock, framed by travertine cladding and a timber-slat ceiling",
    },
  },
  {
    id: "bath",
    material: "Kohler fittings and anti-skid tiles",
    title: "Kohler fittings, anti-skid floors",
    detail:
      "Bathrooms have Kohler fittings, anti-skid floor tiles, designer glazed tiles on the walls and wall-mounted WCs.",
    image: {
      src: "/images/about/bathroom.webp",
      width: 1200,
      height: 1600,
      alt: "An SLN villa shower with terracotta and blush glazed tiles, a lit wall niche, bronze Kohler fittings and anti-skid floor tiles",
    },
  },
  {
    id: "wood",
    material: "Wooden flooring",
    title: "Wooden floors in every bedroom",
    detail:
      "Every bedroom has quality wooden flooring, warm underfoot and quiet to live on.",
    image: {
      src: "/images/about/bedroom.webp",
      width: 1200,
      height: 1300,
      alt: "A furnished bedroom in an SLN villa with wooden flooring, an upholstered headboard wall and warm bedside lamps",
    },
  },
  {
    id: "windows",
    material: "3-track UPVC",
    title: "3-track UPVC windows",
    detail:
      "Windows are 3-track UPVC with clear glass and a built-in mosquito mesh, so they seal well and open easily.",
    image: {
      src: "/images/about/upvc-sliding-window.webp",
      width: 1008,
      height: 900,
      alt: "A white UPVC sliding window with clear glass, looking out onto a garden",
    },
  },
];

/** Recognition: the Times Business Awards certificate and the press feature. */
export const recognition = {
  award: {
    name: "Times Business Awards 2026",
    category: "Excellence in Emerging Premium Villa Developer",
    by: "The Times of India",
    certificate: {
      src: "/images/about/certificate.webp",
      width: 1280,
      height: 930,
      alt: "Times Business Awards 2026 Certificate of Excellence presented to SLN Infra for Excellence in Emerging Premium Villa Developer, by The Times of India",
    } satisfies MediaItem,
  },
  press: {
    outlet: "The Times of India",
    headline: "SLN Infra: Building more than homes, building communities",
    quote:
      "We create communities where families build memories, celebrate milestones, and enjoy a better quality of life.",
    speaker: "Sridhar Goud",
    role: "Managing Director, SLN Infra",
    image: {
      src: "/images/about/toi-feature.webp",
      width: 1080,
      height: 617,
      alt: "Clipping of the Times of India feature headlined “SLN Infra: Building more than homes, building communities”, with a render of SLN villas at dusk",
    },
  },
};
