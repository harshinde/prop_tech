import type { AssetType, ProjectLandmark } from './types';

export interface CorridorUtilitySpec {
  label: string;
  value: string;
  detail: string;
}

export interface CorridorVerticalOpportunity {
  assetType: AssetType;
  title: string;
  typicalFormat: string;
  buyerProfile: string;
  pitchHighlight: string;
}

export interface CorridorBrief {
  slug: string;
  shortName: string;
  name: string;
  state: string;
  city: string;
  microMarket: string;
  programTag: string;
  plugAndPlayStatus: string;
  headline: string;
  executiveSummary: string;
  seoDescription: string;
  lat: number;
  lng: number;
  anchorSectors: string[];
  primaryVerticals: AssetType[];
  recommendedStudioVertical: AssetType;
  sampleShowcaseSlug: string;
  sampleShowcaseLabel: string;
  metrics: {
    label: string;
    value: string;
    subtext: string;
  }[];
  utilities: CorridorUtilitySpec[];
  opportunities: CorridorVerticalOpportunity[];
  landmarks: ProjectLandmark[];
  conversionCtaTitle: string;
  conversionCtaBody: string;
  conversionCtaButton: string;
  sourceNote: string;
}

export const NATIONAL_IILB_HIGHLIGHTS = {
  mappedParks: '4,298',
  availableHectares: '88,000+ ha',
  plugAndPlayParks: '258',
  bhavyaNewParks: '100 New Parks',
  bhavyaOutlay: '₹33,660 Cr',
  nicdpNodes: '20 Nodes',
  asOfDate: 'DPIIT India Industrial Land Bank (Dec 2026)',
};

export const CORRIDOR_BRIEFS: CorridorBrief[] = [
  {
    slug: 'dholera-sir',
    shortName: 'Dholera SIR',
    name: 'Dholera Special Investment Region (SIR)',
    state: 'Gujarat',
    city: 'Ahmedabad–Dholera',
    microMarket: 'Activation Area • DMIC Node',
    programTag: 'NICDP Production-Stage Node • DMIC',
    plugAndPlayStatus: 'Operational Trunk Utilities (Activation Area)',
    headline: 'India’s flagship greenfield plug-and-play industrial & semiconductor corridor.',
    executiveSummary:
      'Anchored along the Delhi–Mumbai Industrial Corridor (DMIC), Dholera SIR is among the first four NICDP industrial nodes to enter active production stage. With pre-laid underground trunk utilities, dedicated expressway linkage to Ahmedabad, and an upcoming international cargo airport, both industrial plot allottees and surrounding private township developers rely on clear spatial layouts to convert remote domestic and global investors.',
    seoDescription:
      'Corridor intelligence brief for Dholera SIR, Gujarat: NICDP plug-and-play readiness, DMIC connectivity, industrial & plotted real estate opportunities, and interactive masterplan tools on LayoutPitch.',
    lat: 22.2504,
    lng: 72.1922,
    anchorSectors: ['Semiconductors & Electronics', 'EV & Auto Components', 'Renewable Energy', 'Aerospace & Defence'],
    primaryVerticals: ['industrial_park', 'plotted_estate', 'commercial_sco'],
    recommendedStudioVertical: 'industrial_park',
    sampleShowcaseSlug: 'vayu-logistics',
    sampleShowcaseLabel: 'Vayu Logistics Park (Illustrative Industrial Sample)',
    metrics: [
      {
        label: 'Corridor Classification',
        value: 'NICDP Flagship',
        subtext: 'Completed Activation Area under DMIC',
      },
      {
        label: 'Infrastructure Model',
        value: 'Plug-and-Play',
        subtext: 'Underground power, water, ICT & stormwater trunk',
      },
      {
        label: 'Expressway Access',
        value: '109 km Corridor',
        subtext: 'Direct Ahmedabad–Dholera Greenfield Expressway',
      },
      {
        label: 'Active Private Halo',
        value: '3 Asset Classes',
        subtext: 'Industrial parks, plotted estates & commercial zones',
      },
    ],
    utilities: [
      {
        label: 'Power & Substation Readiness',
        value: 'Dedicated 400/220 kV Grid',
        detail: 'High-uptime industrial power distribution paired with adjacent solar park generation capacity.',
      },
      {
        label: 'Highway, Port & Air Freight',
        value: 'Multi-Modal Access',
        detail: 'Direct access to Ahmedabad–Dholera Expressway, upcoming Dholera International Airport, and DFC freight links.',
      },
      {
        label: 'Water & Effluent Systems',
        value: 'Centralized WTP / CETP',
        detail: 'Pre-built potable water pipelines, industrial recycled water lines, and common effluent treatment.',
      },
      {
        label: 'Approval & Transparency Norms',
        value: 'Single-Window & RERA',
        detail: 'Town Planning (TP) scheme zoning for public industrial land and GujRERA disclosure standards for private plotted estates.',
      },
    ],
    opportunities: [
      {
        assetType: 'industrial_park',
        title: 'Private Industrial & Ancillary Logistics Parks',
        typicalFormat: '2–15 Acre Serviced Parcels & 40,000–120,000 sq.ft Grade-A Sheds',
        buyerProfile: 'Global OEM suppliers, electronics & EV vendors, institutional 3PL operators',
        pitchHighlight: 'Present clear CAD bay specs, power load (MVA), and port/airport drive times to out-of-state CXOs.',
      },
      {
        assetType: 'plotted_estate',
        title: 'Executive & NRI Plotted Townships (TP Schemes)',
        typicalFormat: '1,800 – 5,000 sq.ft NA-Approved Residential Plots',
        buyerProfile: 'Gujarat & Mumbai investors, NRI diaspora buyers evaluating remote appreciation',
        pitchHighlight: 'Show sanctioned TP plot boundaries, road widths, and verified RERA QR codes on one mobile link.',
      },
      {
        assetType: 'commercial_sco',
        title: 'Mixed-Use & Support Commercial Plazas',
        typicalFormat: 'Shop-Cum-Office Plots & Hospitality Retail Frontage',
        buyerProfile: 'Regional retail chains, business hotels, and institutional yield investors',
        pitchHighlight: 'Highlight highway frontage visibility, live unit availability, and projected lease yields.',
      },
    ],
    landmarks: [
      {
        id: 'dholera-airport',
        name: 'Dholera International Airport Site',
        category: 'airport',
        distanceKm: 16.5,
        driveTime: '20 mins',
        lat: 22.3695,
        lng: 72.2489,
      },
      {
        id: 'dholera-exp',
        name: 'Ahmedabad–Dholera Expressway Entry',
        category: 'highway',
        distanceKm: 4.2,
        driveTime: '6 mins',
        lat: 22.2812,
        lng: 72.2125,
      },
      {
        id: 'dholera-abcd',
        name: 'Dholera ABCD Command Building',
        category: 'business_hub',
        distanceKm: 2.1,
        driveTime: '4 mins',
        lat: 22.2561,
        lng: 72.2004,
      },
      {
        id: 'dholera-solar',
        name: 'Dholera Ultra Mega Solar Park',
        category: 'business_hub',
        distanceKm: 18.0,
        driveTime: '22 mins',
        lat: 22.1422,
        lng: 72.2751,
      },
    ],
    conversionCtaTitle: 'Launching a plotted or industrial project in Dholera SIR?',
    conversionCtaBody:
      'Give Mumbai, Ahmedabad, and NRI buyers one interactive link with your sanctioned TP layout, live plot availability, verified GujRERA QR code, and lead-locked broker attribution.',
    conversionCtaButton: 'Build Your Dholera Pitch in Studio',
    sourceNote:
      'Macro corridor indicators compiled from public DPIIT India Industrial Land Bank (IILB), NICDP, and Dholera Industrial City Development Ltd. releases.',
  },
  {
    slug: 'chakan-midc',
    shortName: 'Chakan MIDC',
    name: 'Chakan–Talegaon MIDC Industrial Belt',
    state: 'Maharashtra',
    city: 'Pune',
    microMarket: 'Chakan MIDC Phases I–V & NH-60',
    programTag: 'IILB Mapped Auto & Logistics Cluster',
    plugAndPlayStatus: 'Mature Industrial Ecosystem + Grade-A Private Parks',
    headline: 'Western India’s highest-velocity automotive, EV, and Grade-A warehousing hub.',
    executiveSummary:
      'Chakan–Talegaon anchors Maharashtra’s automotive, EV manufacturing, and modern 3PL warehousing ecosystem. High tenant demand from global OEMs and e-commerce fulfillment networks drives active leasing across private Grade-A industrial parks, built-to-suit factories, and adjacent commercial/plotted zones along NH-60 and the Mumbai–Pune Expressway corridor.',
    seoDescription:
      'Corridor intelligence brief for Chakan–Talegaon MIDC, Pune: automotive & Grade-A warehousing benchmarks, highway connectivity, and interactive masterplan leasing tools on LayoutPitch.',
    lat: 18.7606,
    lng: 73.8636,
    anchorSectors: ['Automotive & EV OEMs', 'Grade-A 3PL Warehousing', 'Precision Engineering', 'Industrial Automation'],
    primaryVerticals: ['industrial_park', 'commercial_sco', 'plotted_estate'],
    recommendedStudioVertical: 'industrial_park',
    sampleShowcaseSlug: 'vayu-logistics',
    sampleShowcaseLabel: 'Vayu Industrial & Logistics Park (Illustrative Chakan Sample)',
    metrics: [
      {
        label: 'Cluster Maturity',
        value: 'MIDC Phases I–V',
        subtext: 'Dense OEM + Tier-1 & Tier-2 supplier base',
      },
      {
        label: 'Warehousing Spec',
        value: '12m Clear • FM2',
        subtext: 'Standard Grade-A bay height & 5T/sqm floor load',
      },
      {
        label: 'Corridor Spine',
        value: 'NH-60 + Ring Road',
        subtext: 'Direct Pune–Nashik & Mumbai Expressway access',
      },
      {
        label: 'Deal Channel',
        value: 'IPCs + Direct CXOs',
        subtext: 'High remote shortlisting by Mumbai & global teams',
      },
    ],
    utilities: [
      {
        label: 'Industrial Power Supply',
        value: 'MSEDCL HT Substations',
        detail: 'Continuous high-tension industrial feeders supporting heavy stamping, EV assembly, and cold-chain loads.',
      },
      {
        label: 'Freight & Port Connectivity',
        value: 'JNPT & Expressways',
        detail: 'Streamlined container movement to Mumbai–Pune Expressway, JNPT Port (~145 km), and upcoming Pune Ring Road.',
      },
      {
        label: 'Grade-A Park Amenities',
        value: 'Plug-and-Play Docks',
        detail: 'Private parks offer hydraulic dock levellers, 18m+ truck aprons, ESFR sprinklers, and STP/ETP compliance.',
      },
      {
        label: 'Compliance & Leasing Docs',
        value: 'MIDC / MahaRERA Ready',
        detail: 'Clear industrial zoning, fire NOCs, and structured lease-rate / CAM disclosure sheets for corporate tenants.',
      },
    ],
    opportunities: [
      {
        assetType: 'industrial_park',
        title: 'Grade-A Warehousing & Built-to-Suit (BTS) Parks',
        typicalFormat: '25,000 – 150,000 sq.ft Modular Bays & Dock Blocks',
        buyerProfile: '3PL logistics players, e-commerce fulfillment, EV & auto ancillary manufacturers',
        pitchHighlight: 'Let leasing teams filter bays by clear height, dock doors, power kVA, and monthly rent calculators live.',
      },
      {
        assetType: 'commercial_sco',
        title: 'Industrial Support Retail & Office Plazas',
        typicalFormat: 'Highway-Facing Showrooms, Bank Branches & Service Offices',
        buyerProfile: 'Industrial equipment distributors, logistics offices, local commercial investors',
        pitchHighlight: 'Showcase NH-60 frontage metrics and lock channel-partner leads across Pune broker networks.',
      },
      {
        assetType: 'plotted_estate',
        title: 'Executive Residential Plotted Developments',
        typicalFormat: '1,500 – 3,500 sq.ft RERA-Registered Villa Plots',
        buyerProfile: 'Plant heads, PCMC/Pune professionals, and long-term corridor investors',
        pitchHighlight: 'Combine CAD plot availability with live drive-time maps to MIDC hubs and Pune airport.',
      },
    ],
    landmarks: [
      {
        id: 'chakan-nh60',
        name: 'NH-60 Pune–Nashik Highway Junction',
        category: 'highway',
        distanceKm: 3.5,
        driveTime: '8 mins',
        lat: 18.7582,
        lng: 73.8491,
      },
      {
        id: 'chakan-talegaon',
        name: 'Talegaon MIDC Logistics Cluster',
        category: 'business_hub',
        distanceKm: 14.2,
        driveTime: '22 mins',
        lat: 18.7351,
        lng: 73.7398,
      },
      {
        id: 'chakan-exp',
        name: 'Mumbai–Pune Expressway Interchange',
        category: 'highway',
        distanceKm: 22.4,
        driveTime: '32 mins',
        lat: 18.7185,
        lng: 73.6812,
      },
      {
        id: 'chakan-airport',
        name: 'Pune International Airport (PNQ)',
        category: 'airport',
        distanceKm: 29.0,
        driveTime: '48 mins',
        lat: 18.5793,
        lng: 73.9089,
      },
    ],
    conversionCtaTitle: 'Leasing or selling a Grade-A park in Chakan–Talegaon?',
    conversionCtaBody:
      'Equip your leasing desk and IPC partners with an interactive bay-by-bay masterplan, instant lease-cost calculators, and real-time tenant demand heatmaps.',
    conversionCtaButton: 'Build Your Chakan Pitch in Studio',
    sourceNote:
      'Macro corridor indicators compiled from public DPIIT India Industrial Land Bank (IILB) and Maharashtra Industrial Development Corporation (MIDC) disclosures.',
  },
  {
    slug: 'devanahalli-kiadb',
    shortName: 'Devanahalli KIADB',
    name: 'Devanahalli Aerospace & KIADB Corridor',
    state: 'Karnataka',
    city: 'Bengaluru',
    microMarket: 'North Bengaluru • NH-44 & STRR Belt',
    programTag: 'KIADB Aerospace SEZ + Airport Growth Node',
    plugAndPlayStatus: 'Operational Aerospace Park + Active Private Launches',
    headline: 'North Bengaluru’s airport-led hub for aerospace, tech parks, and luxury plotted estates.',
    executiveSummary:
      'Driven by Kempegowda International Airport (BLR), the KIADB Hi-Tech Defence & Aerospace Park, and the Satellite Town Ring Road (STRR), Devanahalli represents one of India’s strongest real estate micro-markets. High-ticket plotted villa communities, hospitality retail, and clean-tech industrial campuses compete for domestic tech executives and global NRI buyers who evaluate layouts extensively on mobile.',
    seoDescription:
      'Corridor intelligence brief for Devanahalli & KIADB Aerospace Park, North Bengaluru: airport connectivity, STRR growth drivers, plotted villa & industrial market context on LayoutPitch.',
    lat: 13.2473,
    lng: 77.7138,
    anchorSectors: ['Aerospace & Defence', 'IT / GCC Campuses', 'Luxury Plotted Communities', 'Airport Logistics'],
    primaryVerticals: ['plotted_estate', 'industrial_park', 'commercial_sco'],
    recommendedStudioVertical: 'plotted_estate',
    sampleShowcaseSlug: 'solara-grove',
    sampleShowcaseLabel: 'Solara Grove (Illustrative Devanahalli CAD Sample)',
    metrics: [
      {
        label: 'Primary Anchor',
        value: 'BLR Airport + KIADB',
        subtext: '3,000+ acre Aerospace & Hardware Park ecosystem',
      },
      {
        label: 'Ring Road Catalyst',
        value: 'STRR + NH-44',
        subtext: 'Seamless link to Doddaballapura, Hoskote & Hosur',
      },
      {
        label: 'Dominant Buyer Mix',
        value: 'Tech CXOs + NRIs',
        subtext: 'High preference for Vastu & road-width precision',
      },
      {
        label: 'Distribution Structure',
        value: 'CP-Led Launches',
        subtext: '100+ active Bengaluru channel partners per project',
      },
    ],
    utilities: [
      {
        label: 'Aviation & Metro Linkages',
        value: 'BLR + Blue Line Metro',
        detail: '12–18 minute airport access complemented by Namma Metro Airport Line connectivity along NH-44.',
      },
      {
        label: 'Industrial & Tech Power',
        value: 'BESCOM Dedicated Feeders',
        detail: 'Established substations serving KIADB industrial zones, data centers, and gated residential layouts.',
      },
      {
        label: 'Sanctioned Layout Standards',
        value: 'BIAAPA & KA-RERA',
        detail: 'Buyers expect verified BIAAPA/DTCP approvals, 40–60 ft internal roads, and instant KA-RERA QR verification.',
      },
      {
        label: 'Surrounding Freight Ring',
        value: 'STRR Connectivity',
        detail: 'Satellite Town Ring Road links Devanahalli directly to Tumakuru, Hoskote warehousing, and Tamil Nadu border hubs.',
      },
    ],
    opportunities: [
      {
        assetType: 'plotted_estate',
        title: 'Gated Luxury Villa Plot Communities',
        typicalFormat: '2,400 – 4,800 sq.ft BIAAPA & KA-RERA Approved Plots',
        buyerProfile: 'Bengaluru tech leaders, startup founders, and US/UK/Singapore-based NRIs',
        pitchHighlight: 'Launch pre-construction using crisp interactive CAD site plans with East/North Vastu filters and EMI calculators.',
      },
      {
        assetType: 'industrial_park',
        title: 'Clean-Tech Manufacturing & Air-Cargo Logistics',
        typicalFormat: '1–10 Acre KIADB-Adjacent Industrial Parcels & Cold-Chain Bays',
        buyerProfile: 'Aerospace component makers, electronics assemblers, air-freight 3PLs',
        pitchHighlight: 'Highlight exact airport cargo terminal drive times and utility load specifications on interactive maps.',
      },
      {
        assetType: 'commercial_sco',
        title: 'NH-44 High-Street Retail & Hospitality Plazas',
        typicalFormat: 'Boutique Commercial Blocks & F&B Destinations',
        buyerProfile: 'HNI yield investors and hospitality brands targeting airport corridor footfall',
        pitchHighlight: 'Track unit-level inquiry velocity to price anchor corner units off live market demand.',
      },
    ],
    landmarks: [
      {
        id: 'dev-airport',
        name: 'Kempegowda International Airport (BLR)',
        category: 'airport',
        distanceKm: 11.4,
        driveTime: '14 mins',
        lat: 13.1986,
        lng: 77.7066,
      },
      {
        id: 'dev-kiadb',
        name: 'KIADB Hi-Tech Defence & Aerospace Park',
        category: 'business_hub',
        distanceKm: 9.2,
        driveTime: '13 mins',
        lat: 13.1641,
        lng: 77.7215,
      },
      {
        id: 'dev-strr',
        name: 'NH-44 & STRR Interchange',
        category: 'highway',
        distanceKm: 5.0,
        driveTime: '7 mins',
        lat: 13.2591,
        lng: 77.7092,
      },
      {
        id: 'dev-doddaballapur',
        name: 'Doddaballapura Industrial Node',
        category: 'business_hub',
        distanceKm: 16.8,
        driveTime: '22 mins',
        lat: 13.2952,
        lng: 77.5418,
      },
    ],
    conversionCtaTitle: 'Launching a plotted or industrial layout in North Bengaluru?',
    conversionCtaBody:
      'Turn your sanctioned BIAAPA CAD layout into a WhatsApp-ready interactive pitch with Vastu filters, 45-day Channel Partner lead locking, and live unit demand heatmaps.',
    conversionCtaButton: 'Build Your Devanahalli Pitch in Studio',
    sourceNote:
      'Macro corridor indicators compiled from public DPIIT India Industrial Land Bank (IILB), KIADB, and Bengaluru Airport Region planning disclosures.',
  },
  {
    slug: 'dwarka-expressway-ncr',
    shortName: 'Dwarka Exp & NCR',
    name: 'Dwarka Expressway & Greater Noida–NCR Belt',
    state: 'Haryana / Uttar Pradesh',
    city: 'Gurugram & NCR',
    microMarket: 'New Gurugram • NH-48 • IMT Manesar & IITGNL',
    programTag: 'NCR Commercial SCO + NICDP Production Corridor',
    plugAndPlayStatus: 'Operational Expressway + IITGNL Plug-and-Play Node',
    headline: 'NCR’s premier commercial SCO, high-street strata, and industrial logistics corridor.',
    executiveSummary:
      'Spanning the operational Dwarka Expressway, NH-48 / IMT Manesar, and NICDP’s completed Integrated Industrial Township Greater Noida (IITGNL), the NCR growth ring drives India’s highest concentration of Shop-Cum-Office (SCO) plazas, commercial strata investments, and institutional warehousing parks. Multi-broker mandate launches thrive when every partner shares one live inventory truth.',
    seoDescription:
      'Corridor intelligence brief for Dwarka Expressway, Gurugram & Greater Noida NCR: commercial SCO yields, IMT Manesar & NICDP connectivity, and CP-safe pitch tools on LayoutPitch.',
    lat: 28.4089,
    lng: 76.9685,
    anchorSectors: ['Commercial SCO & High-Street', 'Corporate Offices & GCCs', 'E-Commerce Fulfillment', 'Auto & Electronics Mfg'],
    primaryVerticals: ['commercial_sco', 'industrial_park', 'plotted_estate'],
    recommendedStudioVertical: 'commercial_sco',
    sampleShowcaseSlug: 'apex-84',
    sampleShowcaseLabel: 'Apex 84 High-Street (Illustrative Gurugram SCO Sample)',
    metrics: [
      {
        label: 'Flagship Asset Class',
        value: 'SCO & Strata Retail',
        subtext: 'High-ticket B+G+4 commercial plots & boulevards',
      },
      {
        label: 'Industrial Anchor',
        value: 'IMT Manesar + IITGNL',
        subtext: 'NICDP production-stage township + auto/logistics belt',
      },
      {
        label: 'Aviation Link',
        value: '25–30 min to IGI T3',
        subtext: 'Signal-free access via Dwarka Expressway',
      },
      {
        label: 'Sales Velocity Engine',
        value: 'Mandate + CP Networks',
        subtext: 'Hundreds of NCR channel partners driving launch EOIs',
      },
    ],
    utilities: [
      {
        label: 'Expressway & Metro Grid',
        value: 'Dwarka Exp + NH-48',
        detail: 'Direct cloverleaf linkage connecting New Gurugram sectors, IGI Airport, Southern Peripheral Road, and IMT Manesar.',
      },
      {
        label: 'Commercial Power & Parking',
        value: '100% Backup + Surface Bays',
        detail: 'SCO & high-street formats designed for multi-level F&B, anchor retail, and high daily visitor throughput.',
      },
      {
        label: 'Industrial Plug-and-Play',
        value: 'IITGNL & Manesar Hubs',
        detail: 'NICDP Greater Noida and IMT Manesar provide serviced industrial power, gas, and expressway freight linkages.',
      },
      {
        label: 'Regulatory & Pricing Clarity',
        value: 'HARERA / UP-RERA',
        detail: 'Transparent FAR/ground-coverage disclosures, gated cost sheets, and audited broker lead-lock receipts.',
      },
    ],
    opportunities: [
      {
        assetType: 'commercial_sco',
        title: 'Commercial SCO Plots & High-Street Plazas',
        typicalFormat: '100 – 250 sq.yd B+G+4 SCO Plots & Anchor Retail Units',
        buyerProfile: 'NCR HNI investors, family offices, and national F&B/retail franchisees',
        pitchHighlight: 'Display frontage widths, rental-yield calculators, and corner PLC pricing backed by live unit demand heat.',
      },
      {
        assetType: 'industrial_park',
        title: 'NCR Warehousing & Urban Distribution Hubs',
        typicalFormat: '30,000 – 200,000 sq.ft Grade-A Logistics Facilities (Farrukhnagar / Manesar / YEIDA)',
        buyerProfile: 'Quick-commerce, 3PL networks, consumer electronics and auto suppliers',
        pitchHighlight: 'Share live bay availability and expressway drive-time corridors directly with corporate leasing heads.',
      },
      {
        assetType: 'plotted_estate',
        title: 'DDJAY & Luxury Plotted Townships',
        typicalFormat: '150 – 500 sq.yd RERA-Registered Residential Plots',
        buyerProfile: 'Delhi-NCR end-users and multi-generational family buyers',
        pitchHighlight: 'Protect broker relationships with instant co-branded WhatsApp links and Gate Pass QR codes.',
      },
    ],
    landmarks: [
      {
        id: 'ncr-cloverleaf',
        name: 'Dwarka Expressway – NH-48 Cloverleaf',
        category: 'highway',
        distanceKm: 3.2,
        driveTime: '6 mins',
        lat: 28.4018,
        lng: 76.9762,
      },
      {
        id: 'ncr-global-city',
        name: 'Global City Gurugram Master Node',
        category: 'business_hub',
        distanceKm: 6.5,
        driveTime: '11 mins',
        lat: 28.4315,
        lng: 76.9895,
      },
      {
        id: 'ncr-manesar',
        name: 'IMT Manesar Industrial Hub',
        category: 'business_hub',
        distanceKm: 11.2,
        driveTime: '16 mins',
        lat: 28.3670,
        lng: 76.9316,
      },
      {
        id: 'ncr-igi',
        name: 'Indira Gandhi International Airport (T3)',
        category: 'airport',
        distanceKm: 24.5,
        driveTime: '28 mins',
        lat: 28.5562,
        lng: 77.1000,
      },
    ],
    conversionCtaTitle: 'Launching an SCO plaza, plotted township, or logistics park in NCR?',
    conversionCtaBody:
      'Align your mandate desk and NCR Channel Partners on one live interactive masterplan—complete with rental-yield calculators, 45-day lead locking, and real-time pricing signals.',
    conversionCtaButton: 'Build Your NCR Pitch in Studio',
    sourceNote:
      'Macro corridor indicators compiled from public DPIIT India Industrial Land Bank (IILB), NICDP (IITGNL), and HSIIDC corridor disclosures.',
  },
];

export function getCorridorBySlug(slug: string): CorridorBrief | undefined {
  return CORRIDOR_BRIEFS.find((c) => c.slug === slug);
}
