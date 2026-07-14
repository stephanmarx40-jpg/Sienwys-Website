const hero = "/images/industrial-hero.png";
const studio = "/images/studio-workshop.png";

const categories = [
  "Mining",
  "Industrial",
  "Corporate",
  "Photography",
  "Videography",
  "Drone",
  "Marketing",
  "Prints"
].map((name) => ({ id: name.toLowerCase(), name, slug: name.toLowerCase() }));

export const mockServices = [
  "Mining Videography",
  "Mining Photography",
  "Industrial Photography",
  "Drone Videography",
  "Corporate Video Production",
  "Marketing Content",
  "Canvas Prints",
  "Framed Boardroom Prints"
].map((title, index): any => ({
  id: `service-${index}`,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  summary: `${title} for mining, industrial and corporate teams.`,
  description:
    "A complete production workflow covering pre-production, safety-aware planning, capture, editing and delivery.",
  heroImage: title.includes("Print") ? studio : hero,
  videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  benefits: ["Safety-aware planning", "Cinematic production value", "Campaign-ready deliverables"],
  process: ["Brief", "Pre-production", "Capture", "Post-production", "Delivery"],
  status: "PUBLISHED",
  featured: index < 6,
  metaTitle: title,
  metaDescription: `${title} by Sienwys.`,
  images: [
    { id: `si-${index}-1`, url: hero, alt: `${title} industrial image`, order: 1 },
    { id: `si-${index}-2`, url: studio, alt: `${title} workshop image`, order: 2 }
  ],
  relatedProjects: []
}));

export const mockProjects = [
  "Open Pit Safety Film",
  "Engineering Capability Shoot",
  "Mine Fleet Drone Campaign",
  "Corporate Recruitment Story",
  "Industrial Plant Photography",
  "Boardroom Print Collection",
  "Construction Progress Film",
  "Machinery Launch Campaign"
].map((title, index) => ({
  id: `project-${index}`,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  clientName: ["North Ridge Mining", "Apex Engineering", "Kopano Industrial", "Oreline Group"][index % 4],
  industry: categories[index % categories.length].name,
  location: ["Limpopo", "Gauteng", "Northern Cape", "Mpumalanga"][index % 4],
  projectDate: new Date(2026, index, 10),
  summary: "A cinematic content project built around access, safety, scale and brand clarity.",
  description:
    "This case study demonstrates how a controlled industrial production can become a library of campaign, stakeholder and internal communication assets.",
  coverImage: index % 2 === 0 ? hero : studio,
  challenges: "Careful scheduling around production, site induction and changing light conditions.",
  approach: "A compact shot list captured hero sequences, detail imagery and supporting stills.",
  results: "A reusable content library for presentations, web, social media and boardroom display.",
  behindScenes: "Behind-the-scenes notes and safety planning.",
  status: "PUBLISHED",
  featured: index < 4,
  categories: [categories[index % categories.length], categories[(index + 1) % categories.length]],
  tags: [],
  services: mockServices.slice(0, 3),
  images: [
    { id: `pi-${index}-1`, url: hero, alt: `${title} cover still`, order: 1 },
    { id: `pi-${index}-2`, url: studio, alt: `${title} production still`, order: 2 }
  ],
  videos: [
    {
      id: `pv-${index}-1`,
      title: `${title} showreel`,
      provider: "YouTube",
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      thumbnail: hero,
      order: 1
    }
  ],
  createdAt: new Date(),
  updatedAt: new Date()
}));

mockServices.forEach((service) => {
  service.relatedProjects = mockProjects.slice(0, 3);
});

export const mockPrints = [
  "Copper Dust Horizon",
  "Conveyor Lines",
  "Boardroom Ore Study",
  "Industrial Night Shift",
  "Highveld Machinery",
  "Shaft Light Series"
].map((title, index) => ({
  id: `print-${index}`,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  description: "A premium industrial photographic print suitable for boardrooms and offices.",
  previewImage: index % 2 === 0 ? hero : studio,
  category: index % 2 === 0 ? "Mining photography" : "Industrial photography",
  orientation: index % 2 === 0 ? "Landscape" : "Portrait",
  location: "South Africa",
  printType: index % 3 === 0 ? "Canvas" : index % 3 === 1 ? "Framed print" : "Acrylic print",
  frameOptions: ["Black aluminium", "Natural oak", "No frame"],
  canvasOptions: ["Stretched canvas", "Floating frame"],
  acrylicOptions: ["Gloss acrylic", "Museum mount"],
  startingPrice: index % 2 === 0 ? 1850 : null,
  priceOnRequest: index % 2 === 1,
  availability: "Available on enquiry",
  status: "PUBLISHED",
  featured: index < 3,
  images: [{ id: `print-image-${index}`, url: hero, alt: `${title} print detail`, order: 1 }],
  sizes: [{ id: `size-${index}-1`, label: "A2" }, { id: `size-${index}-2`, label: "A1" }, { id: `size-${index}-3`, label: "Custom boardroom size" }],
  createdAt: new Date(),
  updatedAt: new Date()
}));

export const mockTestimonials = ["M. van Wyk", "Thabo M.", "Elise K.", "Johan P."].map((clientName, index) => ({
  id: `testimonial-${index}`,
  clientName,
  clientCompany: ["North Ridge Mining", "Apex Engineering", "Kopano Industrial", "Oreline Group"][index],
  clientPosition: ["Marketing Manager", "Operations Lead", "Brand Director", "Managing Director"][index],
  quote: "The team understood the environment, worked safely and delivered visuals that made our operation feel premium and credible.",
  image: null,
  order: index,
  visible: true,
  createdAt: new Date(),
  updatedAt: new Date()
}));

export const mockClients = ["North Ridge", "Apex", "Kopano", "Oreline", "Foundry Co", "Steelmark", "Civic Build", "MineCore"].map(
  (name, index) => ({
    id: `client-${index}`,
    name,
    website: "https://example.com",
    logoUrl: hero,
    order: index,
    visible: true,
    createdAt: new Date(),
    updatedAt: new Date()
  })
);

export const mockEnquiries: any[] = [];
