import { Product } from "@/types/product";

export const products: Product[] = [
  {
    // ── Basic Info ──
    id: "prod_101",
    name: "Ultra-Power Hydraulic Press",
    slug: "ultra-power-hydraulic-press-20t",
    brand: "Swastik",
    category: "Heavy Machinery",
    subCategory: "Hydraulics",
    model: "SWK-HP-20T",
    tags: ["hydraulic press", "industrial press", "metal forming", "forging", "heavy machinery", "swastik"],

    // ── Descriptions ──
    shortDescription:
      "20-ton industrial hydraulic press built for high-force pressing, forging, and blanking operations in demanding factory environments.",
    description:
      "The Swastik Ultra-Power Hydraulic Press is engineered for heavy-duty industrial applications requiring consistent, high-force pressing operations. Built with industrial-grade steel and precision hydraulics, it delivers reliable performance in forging, punching, blanking, and assembly operations. Compliant with industrial safety standards and designed for continuous operation in demanding factory environments.",
    highlights: [
      "20 Ton capacity with precision hydraulic control",
      "Industrial Grade Steel frame with anti-corrosion coating",
      "Emergency Stop button and overload pressure relief valve",
      "Adjustable working table height — fits diverse tooling",
      "Low noise operation: < 75 dB at full load",
      "Comply with CE & ISO 9001 safety standards",
    ],
    usageApplications: [
      "Metal sheet forming and blanking",
      "Forging and deep drawing operations",
      "Rubber and plastic compression moulding",
      "Bearing and bushing press-fit assembly",
      "Powder compaction in R&D labs",
    ],

    // ── Media ──
    media: [
      { id: "m1", url: "https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?auto=format&fit=crop&q=80&w=800", type: "image", isMain: true, alt: "Swastik Hydraulic Press front view" },
      { id: "m1b", url: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&q=80&w=800", type: "image", isMain: false, alt: "Swastik Hydraulic Press side view" },
    ],

    // ── Pricing ──
    mrp: 85000,
    sellingPrice: 72000,
    discountPercent: 15,
    gstPercent: 18,

    // ── Inventory ──
    stockStatus: "in_stock",
    stockQuantity: 8,
    lowStockLimit: 3,
    moq: 1,

    // ── Variants ──
    variants: [
      { id: "v1", name: "10 Ton", variantType: "Capacity", price: 45000, stock: 5 },
      { id: "v2", name: "20 Ton", variantType: "Capacity", price: 72000, stock: 3 },
    ],

    // ── Specifications ──
    specifications: [
      { id: "s1", key: "Pressing Capacity", value: "20 Tons" },
      { id: "s2", key: "Input Voltage", value: "440V / 3-Phase" },
      { id: "s2b", key: "Machine Weight", value: "850 kg" },
      { id: "s2c", key: "Warranty", value: "2 Years" },
      { id: "s2d", key: "Stroke Length", value: "200 mm" },
      { id: "s2e", key: "Motor Power", value: "3 kW" },
      { id: "s2f", key: "Table Size", value: "500 × 400 mm" },
      { id: "s2g", key: "Noise Level", value: "< 75 dB" },
    ],
    hsnCode: "8462",
    dimensions: { length: 120, width: 80, height: 220, unit: "cm" },
    productWeight: { value: 850, unit: "kg" },

    // ── Related & Comparison ──
    relatedProductIds: ["prod_103", "prod_104"],
    compareFields: ["Pressing Capacity", "Motor Power", "Machine Weight", "Warranty", "Noise Level"],

    // ── SEO ──
    seo: {
      title: "Swastik Ultra-Power 20 Ton Hydraulic Press | Industrial Press Machine",
      description: "Buy Swastik 20 Ton Industrial Hydraulic Press for metal forming, forging & blanking. CE & ISO certified. GST Invoice. Pan-India delivery.",
      keywords: ["hydraulic press", "20 ton press", "industrial press machine", "swastik hydraulic press", "metal forming machine"],
    },

    // ── Status Flags ──
    isActive: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,

    // ── Social Proof ──
    rating: 4.3,
    reviewCount: 128,
  },

  {
    // ── Basic Info ──
    id: "prod_102",
    name: "Precision CNC Drill Bit Set",
    slug: "precision-cnc-drill-bit-set",
    brand: "ToolMaster",
    category: "Spare Parts",
    subCategory: "Drilling",
    model: "TM-DRBS-25",
    tags: ["drill bit", "cnc drill", "tungsten carbide", "drill set", "machining", "toolmaster"],

    // ── Descriptions ──
    shortDescription:
      "25-piece solid tungsten carbide CNC drill bit set covering 1–13 mm, designed for high-speed drilling in metals, alloys, and composites.",
    description:
      "The ToolMaster Precision CNC Drill Bit Set is designed for high-performance drilling in metals, alloys, and composites. Each bit is precision-ground from solid tungsten carbide for exceptional hardness and heat resistance, extending tool life significantly compared to HSS alternatives. The 25-piece set covers the most common CNC machining sizes in a single package.",
    highlights: [
      "Solid Tungsten Carbide — 3× harder than High Speed Steel",
      "25-piece set covering 1mm to 13mm in 0.5mm increments",
      "Self-centering 135° split-point tip for precise starts",
      "TiN coating for extended tool life and reduced friction",
      "Compatible with CNC machines, drill presses, and hand drills",
      "Stored in a durable labeled case for easy access",
    ],
    usageApplications: [
      "CNC machining centres and milling operations",
      "Drilling stainless steel, aluminium, and cast iron",
      "PCB and electronics manufacturing",
      "Die and mould making",
      "Aerospace and automotive component drilling",
    ],

    // ── Media ──
    media: [
      { id: "m2", url: "https://images.unsplash.com/photo-1504148454958-af99a11d7363?auto=format&fit=crop&q=80&w=800", type: "image", isMain: true, alt: "ToolMaster CNC Drill Bit Set" },
    ],

    // ── Pricing ──
    mrp: 4500,
    sellingPrice: 3200,
    discountPercent: 28,
    gstPercent: 18,

    // ── Inventory ──
    stockStatus: "in_stock",
    stockQuantity: 45,
    lowStockLimit: 10,
    moq: 1,

    // ── Variants ──
    variants: [],

    // ── Specifications ──
    specifications: [
      { id: "s3", key: "Material", value: "Tungsten Carbide (WC-Co)" },
      { id: "s4", key: "Number of Pieces", value: "25" },
      { id: "s4b", key: "Shank Diameter", value: "10 mm" },
      { id: "s4c", key: "Size Range", value: "1 mm – 13 mm" },
      { id: "s4d", key: "Point Angle", value: "135°" },
      { id: "s4e", key: "Coating", value: "TiN (Titanium Nitride)" },
      { id: "s4f", key: "Warranty", value: "1 Year" },
    ],
    hsnCode: "8207",
    dimensions: { length: 32, width: 22, height: 5, unit: "cm" },
    productWeight: { value: 850, unit: "g" },

    // ── Related & Comparison ──
    relatedProductIds: ["prod_106", "prod_105"],
    compareFields: ["Material", "Size Range", "Coating", "Point Angle", "Warranty"],

    // ── SEO ──
    seo: {
      title: "ToolMaster 25-Piece Tungsten Carbide CNC Drill Bit Set | TM-DRBS-25",
      description: "Buy ToolMaster 25-piece tungsten carbide drill bit set for CNC machining. 1–13mm range, TiN coated, 135° split point. GST Invoice available.",
      keywords: ["cnc drill bit set", "tungsten carbide drill bits", "drill bit set 25 piece", "toolmaster drill bits", "industrial drill set"],
    },

    // ── Status Flags ──
    isActive: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,

    // ── Social Proof ──
    rating: 4.5,
    reviewCount: 89,
  },

  {
    // ── Basic Info ──
    id: "prod_103",
    name: "Automated Packing Machine",
    slug: "automated-packing-machine-v4",
    brand: "Swastik",
    category: "Heavy Machinery",
    subCategory: "Packaging",
    model: "SWK-PKG-V4",
    tags: ["packing machine", "packaging machine", "automated packing", "fmcg", "swastik", "plc packaging"],

    // ── Descriptions ──
    shortDescription:
      "High-speed automated packing machine with PLC control and touch-screen HMI, delivering 60 units/min for FMCG, pharma, and food processing lines.",
    description:
      "The Swastik Automated Packing Machine V4 brings high-speed, consistent packaging to your production line. With a touch-screen control panel and PLC automation, it handles a variety of product sizes with minimal changeover time. Ideal for FMCG, pharmaceutical, and food processing industries requiring high-volume, hygienic packaging solutions.",
    highlights: [
      "60 units/min throughput with consistent sealing quality",
      "7-inch touch screen HMI with recipe storage",
      "PLC controlled — supports programmable packing sequences",
      "Low noise operation: < 70 dB",
      "Stainless steel contact parts — food grade compliant",
      "Quick changeover: < 15 minutes for different pack sizes",
    ],
    usageApplications: [
      "FMCG and consumer goods packaging lines",
      "Pharmaceutical blister and sachet packing",
      "Food processing and snack packaging",
      "Chemical and agro-chemical pouch filling",
      "Cosmetic and personal care product packaging",
    ],

    // ── Media ──
    media: [
      { id: "m3", url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800", type: "image", isMain: true, alt: "Swastik Automated Packing Machine V4" },
    ],

    // ── Pricing ──
    mrp: 150000,
    sellingPrice: 135000,
    discountPercent: 10,
    gstPercent: 18,

    // ── Inventory ──
    stockStatus: "out_of_stock",
    stockQuantity: 0,
    lowStockLimit: 2,
    moq: 1,

    // ── Variants ──
    variants: [],

    // ── Specifications ──
    specifications: [
      { id: "s5", key: "Packing Speed", value: "60 PPM" },
      { id: "s6", key: "Air Pressure Required", value: "6 Bar" },
      { id: "s6b", key: "Motor Power", value: "3.5 kW" },
      { id: "s6c", key: "HMI Display", value: "7-inch Touch Screen" },
      { id: "s6d", key: "Machine Weight", value: "620 kg" },
      { id: "s6e", key: "Voltage", value: "415V / 3-Phase" },
      { id: "s6f", key: "Warranty", value: "1 Year" },
    ],
    hsnCode: "8422",
    dimensions: { length: 200, width: 120, height: 160, unit: "cm" },
    productWeight: { value: 620, unit: "kg" },

    // ── Related & Comparison ──
    relatedProductIds: ["prod_101", "prod_104"],
    compareFields: ["Packing Speed", "Motor Power", "Machine Weight", "Voltage", "Warranty"],

    // ── SEO ──
    seo: {
      title: "Swastik Automated Packing Machine V4 | 60 PPM PLC Packaging Machine",
      description: "Buy Swastik Automated Packing Machine V4 — 60 units/min, PLC controlled, touch screen HMI. Food grade stainless steel. GST Invoice.",
      keywords: ["automated packing machine", "packaging machine india", "plc packing machine", "swastik packing machine", "fmcg packaging equipment"],
    },

    // ── Status Flags ──
    isActive: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,

    // ── Social Proof ──
    rating: 4.1,
    reviewCount: 42,
  },

  {
    // ── Basic Info ──
    id: "prod_104",
    name: "Industrial Air Compressor",
    slug: "industrial-air-compressor-10hp",
    brand: "AirTech",
    category: "Heavy Machinery",
    subCategory: "Pneumatics",
    model: "AT-COMP-10HP",
    tags: ["air compressor", "industrial compressor", "oil-free compressor", "airtech", "pneumatic", "10hp compressor"],

    // ── Descriptions ──
    shortDescription:
      "10 HP oil-free industrial air compressor with 500-litre tank, 8-bar pressure, and low-vibration design for continuous-duty pneumatic applications.",
    description:
      "The AirTech Industrial Air Compressor is a high-efficiency, oil-free reciprocating compressor built for continuous-duty applications. Its robust cast-iron cylinder and low-vibration design ensure long service life with minimal maintenance. Suitable for painting, sandblasting, pneumatic tools, and automated assembly lines.",
    highlights: [
      "10 HP motor with 100% duty cycle capability",
      "Oil-free operation — no contamination risk for sensitive processes",
      "500 litre receiver tank with pressure gauge and safety valve",
      "Low vibration rubber mounting — reduces structure-borne noise",
      "Automatic pressure switch with manual override",
      "Thermal overload protection on motor",
    ],
    usageApplications: [
      "Spray painting and surface finishing",
      "Pneumatic tool operation (grinders, drills, wrenches)",
      "Sand and shot blasting",
      "Automated assembly line air supply",
      "Textile machinery pneumatic actuation",
    ],

    // ── Media ──
    media: [
      { id: "m4", url: "https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&q=80&w=800", type: "image", isMain: true, alt: "AirTech Industrial Air Compressor 10HP" },
    ],

    // ── Pricing ──
    mrp: 62000,
    sellingPrice: 54000,
    discountPercent: 13,
    gstPercent: 18,

    // ── Inventory ──
    stockStatus: "in_stock",
    stockQuantity: 12,
    lowStockLimit: 4,
    moq: 1,

    // ── Variants ──
    variants: [
      { id: "v3", name: "5 HP", variantType: "Capacity", price: 32000, stock: 8 },
      { id: "v4", name: "10 HP", variantType: "Capacity", price: 54000, stock: 4 },
    ],

    // ── Specifications ──
    specifications: [
      { id: "s7", key: "Motor Power", value: "10 HP (7.5 kW)" },
      { id: "s8", key: "Tank Capacity", value: "500 L" },
      { id: "s8b", key: "Max Pressure", value: "8 Bar (116 PSI)" },
      { id: "s8c", key: "Free Air Delivery", value: "42 CFM" },
      { id: "s8d", key: "Voltage", value: "415V / 3-Phase" },
      { id: "s8e", key: "Machine Weight", value: "310 kg" },
      { id: "s8f", key: "Noise Level", value: "< 72 dB" },
      { id: "s8g", key: "Warranty", value: "2 Years" },
    ],
    hsnCode: "8414",
    dimensions: { length: 150, width: 70, height: 130, unit: "cm" },
    productWeight: { value: 310, unit: "kg" },

    // ── Related & Comparison ──
    relatedProductIds: ["prod_101", "prod_103"],
    compareFields: ["Motor Power", "Tank Capacity", "Max Pressure", "Machine Weight", "Warranty"],

    // ── SEO ──
    seo: {
      title: "AirTech 10 HP Industrial Oil-Free Air Compressor 500L | AT-COMP-10HP",
      description: "Buy AirTech 10 HP industrial oil-free air compressor with 500L tank, 8 Bar pressure. Low vibration, auto pressure switch. GST Invoice.",
      keywords: ["industrial air compressor", "10hp air compressor", "oil free compressor", "airtech compressor", "500 litre compressor"],
    },

    // ── Status Flags ──
    isActive: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,

    // ── Social Proof ──
    rating: 4.4,
    reviewCount: 76,
  },

  {
    // ── Basic Info ──
    id: "prod_105",
    name: "Heavy Duty Welding Machine",
    slug: "heavy-duty-welding-machine-arc",
    brand: "ToolMaster",
    category: "Welding Equipment",
    subCategory: "Arc Welding",
    model: "TM-ARC-250",
    tags: ["welding machine", "arc welder", "mma welder", "igbt inverter", "toolmaster", "250 amp welder"],

    // ── Descriptions ──
    shortDescription:
      "250A IGBT inverter arc welding machine with dual-voltage input (220V/440V), 60% duty cycle, and thermal overload protection for professional fabrication.",
    description:
      "The ToolMaster Heavy Duty Arc Welding Machine is designed for professional fabricators, workshops, and construction sites demanding reliable, high-amperage welding. With dual-voltage input compatibility and IGBT inverter technology, it offers energy-efficient, smooth arc performance suitable for mild steel, stainless steel, and cast iron welding.",
    highlights: [
      "250 Amp output — handles up to 6mm electrode diameter",
      "Dual voltage input: 220V single-phase or 440V three-phase",
      "IGBT inverter technology for stable arc and fuel efficiency",
      "60% duty cycle at 250A — built for continuous operation",
      "Thermal overload protection with auto-restart",
      "Lightweight at 8.5 kg — portable to job sites",
    ],
    usageApplications: [
      "Structural steel fabrication and erection",
      "Pipe welding and pressure vessel fabrication",
      "Sheet metal and automotive body repair",
      "Construction site welding and maintenance",
      "Repair and maintenance of industrial machinery",
    ],

    // ── Media ──
    media: [
      { id: "m5", url: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&q=80&w=800", type: "image", isMain: true, alt: "ToolMaster Heavy Duty Arc Welding Machine 250A" },
    ],

    // ── Pricing ──
    mrp: 28000,
    sellingPrice: 23500,
    discountPercent: 16,
    gstPercent: 18,

    // ── Inventory ──
    stockStatus: "in_stock",
    stockQuantity: 20,
    lowStockLimit: 5,
    moq: 1,

    // ── Variants ──
    variants: [],

    // ── Specifications ──
    specifications: [
      { id: "s9", key: "Rated Output Current", value: "250 A" },
      { id: "s10", key: "Input Voltage", value: "220V / 440V (dual)" },
      { id: "s10b", key: "Duty Cycle", value: "60% @ 250A" },
      { id: "s10c", key: "Open Circuit Voltage", value: "68 V" },
      { id: "s10d", key: "Electrode Size", value: "2.0 – 6.0 mm" },
      { id: "s10e", key: "Machine Weight", value: "8.5 kg" },
      { id: "s10f", key: "Efficiency", value: "≥ 85%" },
      { id: "s10g", key: "Warranty", value: "1 Year" },
    ],
    hsnCode: "8515",
    dimensions: { length: 38, width: 18, height: 28, unit: "cm" },
    productWeight: { value: 8.5, unit: "kg" },

    // ── Related & Comparison ──
    relatedProductIds: ["prod_102", "prod_106"],
    compareFields: ["Rated Output Current", "Duty Cycle", "Input Voltage", "Machine Weight", "Warranty"],

    // ── SEO ──
    seo: {
      title: "ToolMaster 250A Arc Welding Machine IGBT Inverter | TM-ARC-250",
      description: "Buy ToolMaster 250A IGBT inverter arc welding machine. Dual voltage 220V/440V, 60% duty cycle. Lightweight 8.5 kg. GST Invoice.",
      keywords: ["arc welding machine", "250 amp welder", "igbt welding machine", "toolmaster welder", "mma welding machine india"],
    },

    // ── Status Flags ──
    isActive: true,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: true,

    // ── Social Proof ──
    rating: 4.2,
    reviewCount: 53,
  },

  {
    // ── Basic Info ──
    id: "prod_106",
    name: "Precision Measuring Caliper Set",
    slug: "precision-measuring-caliper-set",
    brand: "MetriX",
    category: "Spare Parts",
    subCategory: "Measuring",
    model: "MX-CAL-300D",
    tags: ["caliper", "digital caliper", "vernier caliper", "measuring tool", "metrix", "precision measurement"],

    // ── Descriptions ──
    shortDescription:
      "IP54-rated digital caliper with ±0.01mm accuracy, 0–300mm range, stainless steel body, and instant metric/imperial switching for quality control.",
    description:
      "The MetriX Precision Measuring Caliper Set is the standard tool for quality control and inspection in machining, fabrication, and metrology environments. The digital display provides instant, accurate readings in metric and imperial units. The stainless steel construction ensures durability and corrosion resistance in workshop conditions.",
    highlights: [
      "±0.01 mm accuracy — meets DIN 862 standard",
      "Stainless steel body with hardened measuring faces",
      "Digital LCD display — reads in mm and inches",
      "0–300 mm measuring range for versatile use",
      "Zero/Origin button for instant relative measurement",
      "IP54-rated for dust and coolant splash resistance",
    ],
    usageApplications: [
      "In-process quality inspection on CNC machines",
      "Incoming and outgoing material inspection",
      "Dimensional verification of machined components",
      "Metrology lab and calibration use",
      "Sheet metal and fabrication measurement",
    ],

    // ── Media ──
    media: [
      { id: "m6", url: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&q=80&w=800", type: "image", isMain: true, alt: "MetriX Digital Caliper 300mm" },
    ],

    // ── Pricing ──
    mrp: 3800,
    sellingPrice: 2900,
    discountPercent: 24,
    gstPercent: 18,

    // ── Inventory ──
    stockStatus: "in_stock",
    stockQuantity: 60,
    lowStockLimit: 10,
    moq: 1,

    // ── Variants ──
    variants: [],

    // ── Specifications ──
    specifications: [
      { id: "s11", key: "Measuring Range", value: "0 – 300 mm" },
      { id: "s12", key: "Accuracy", value: "± 0.01 mm" },
      { id: "s12b", key: "Resolution", value: "0.01 mm / 0.0005 in" },
      { id: "s12c", key: "Material", value: "Stainless Steel (SUS630)" },
      { id: "s12d", key: "Display", value: "Digital LCD" },
      { id: "s12e", key: "Protection Rating", value: "IP54" },
      { id: "s12f", key: "Battery", value: "SR44 (1.55V)" },
      { id: "s12g", key: "Warranty", value: "1 Year" },
    ],
    hsnCode: "9017",
    dimensions: { length: 35, width: 8, height: 3, unit: "cm" },
    productWeight: { value: 320, unit: "g" },

    // ── Related & Comparison ──
    relatedProductIds: ["prod_102", "prod_105"],
    compareFields: ["Measuring Range", "Accuracy", "Material", "Protection Rating", "Warranty"],

    // ── SEO ──
    seo: {
      title: "MetriX Digital Caliper 300mm ±0.01mm IP54 | MX-CAL-300D",
      description: "Buy MetriX 300mm digital caliper with ±0.01mm accuracy, IP54 rating. Stainless steel, mm/inch display. Ideal for QC and machining.",
      keywords: ["digital caliper 300mm", "precision caliper", "vernier caliper india", "metrix caliper", "ip54 digital caliper"],
    },

    // ── Status Flags ──
    isActive: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,

    // ── Social Proof ──
    rating: 4.6,
    reviewCount: 211,
  },
];

export const categories = [
  { name: "Heavy Machinery", icon: "⚙️", slug: "heavy-machinery" },
  { name: "Spare Parts", icon: "🔩", slug: "spare-parts" },
  { name: "Welding Equipment", icon: "🔥", slug: "welding-equipment" },
  { name: "Safety Gear", icon: "🦺", slug: "safety-gear" },
  { name: "Electrical", icon: "⚡", slug: "electrical" },
  { name: "Pneumatics", icon: "💨", slug: "pneumatics" },
];

export const brands = [...new Set(products.map((p) => p.brand))];
