import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const hero = "/images/industrial-hero.png";
const studio = "/images/studio-workshop.png";

const serviceTitles = [
  "Mining Videography",
  "Mining Photography",
  "Industrial Photography",
  "Drone Videography",
  "Corporate Video Production",
  "Marketing Content",
  "Social Media Content",
  "Event Coverage",
  "Canvas Prints",
  "Framed Boardroom Prints",
  "Custom Corporate Artwork"
];

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@sienwys.co.za";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Sienwys Admin",
      email,
      passwordHash: await bcrypt.hash(password, 12)
    }
  });

  await prisma.testimonial.deleteMany();
  await prisma.client.deleteMany();

  for (const name of ["Mining", "Industrial", "Corporate", "Photography", "Videography", "Drone", "Marketing", "Prints"]) {
    await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) }
    });
  }

  for (const title of serviceTitles) {
    const slug = slugify(title);
    await prisma.service.upsert({
      where: { slug },
      update: {},
      create: {
        title,
        slug,
        summary: `${title} for mining, industrial and corporate teams that need polished visual assets.`,
        description:
          "A complete production workflow covering pre-production, safety-aware planning, capture, editing and delivery. This placeholder content is ready for replacement through the admin dashboard.",
        heroImage: title.includes("Print") || title.includes("Artwork") ? studio : hero,
        benefits: ["Safety-aware planning", "Cinematic production value", "Campaign-ready deliverables"],
        process: ["Brief", "Pre-production", "Capture", "Post-production", "Delivery"],
        status: "PUBLISHED",
        featured: ["Mining Videography", "Industrial Photography", "Drone Videography", "Canvas Prints", "Marketing Content", "Corporate Video Production"].includes(title),
        metaTitle: title,
        metaDescription: `${title} by Sienwys.`,
        images: {
          create: [
            { url: hero, alt: `${title} industrial image`, order: 1 },
            { url: studio, alt: `${title} workshop image`, order: 2 }
          ]
        }
      }
    });
  }

  const categories = await prisma.category.findMany();
  const services = await prisma.service.findMany();
  const projectNames = [
    "Open Pit Safety Film",
    "Engineering Capability Shoot",
    "Mine Fleet Drone Campaign",
    "Corporate Recruitment Story",
    "Industrial Plant Photography",
    "Boardroom Print Collection",
    "Construction Progress Film",
    "Machinery Launch Campaign"
  ];

  for (let index = 0; index < projectNames.length; index += 1) {
    const title = projectNames[index];
    const slug = slugify(title);
    const projectCategories = categories.slice(index % 3, index % 3 + 3);
    await prisma.project.upsert({
      where: { slug },
      update: {},
      create: {
        title,
        slug,
        clientName: ["North Ridge Mining", "Apex Engineering", "Kopano Industrial", "Oreline Group"][index % 4],
        industry: projectCategories[0]?.name ?? "Industrial",
        location: ["Limpopo", "Gauteng", "Northern Cape", "Mpumalanga"][index % 4],
        projectDate: new Date(2026, index, 10),
        summary: "A cinematic content project built around access, safety, scale and brand clarity.",
        description:
          "This case study demonstrates how a controlled industrial production can become a library of campaign, stakeholder and internal communication assets.",
        coverImage: index % 2 === 0 ? hero : studio,
        challenges: "The project required careful scheduling around production, site induction and changing light conditions.",
        approach: "Sienwys planned a compact shot list, captured hero sequences, detail imagery and supporting stills, then edited assets for multiple channels.",
        results: "The client received a reusable content library for presentations, web, social media and boardroom display.",
        behindScenes: "Behind-the-scenes notes, safety planning and crew details can be expanded in the dashboard.",
        status: "PUBLISHED",
        featured: index < 4,
        categories: { connect: projectCategories.map((category) => ({ id: category.id })) },
        services: { connect: services.slice(0, 3).map((service) => ({ id: service.id })) },
        images: {
          create: [
            { url: hero, alt: `${title} cover still`, order: 1 },
            { url: studio, alt: `${title} production still`, order: 2 }
          ]
        },
        videos: {
          create: [
            {
              title: `${title} showreel`,
              provider: "YouTube",
              url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
              thumbnail: hero,
              order: 1
            }
          ]
        }
      }
    });
  }

  const printNames = [
    "Copper Dust Horizon",
    "Conveyor Lines",
    "Boardroom Ore Study",
    "Industrial Night Shift",
    "Highveld Machinery",
    "Shaft Light Series"
  ];

  for (let index = 0; index < printNames.length; index += 1) {
    const title = printNames[index];
    await prisma.printProduct.upsert({
      where: { slug: slugify(title) },
      update: {},
      create: {
        title,
        slug: slugify(title),
        description: "A premium industrial photographic print suitable for boardrooms, offices and reception spaces.",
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
        images: { create: [{ url: hero, alt: `${title} print detail`, order: 1 }] },
        sizes: { create: [{ label: "A2" }, { label: "A1" }, { label: "Custom boardroom size" }] }
      }
    });
  }

  for (let index = 0; index < 4; index += 1) {
    await prisma.testimonial.create({
      data: {
        clientName: ["M. van Wyk", "Thabo M.", "Elise K.", "Johan P."][index],
        clientCompany: ["North Ridge Mining", "Apex Engineering", "Kopano Industrial", "Oreline Group"][index],
        clientPosition: ["Marketing Manager", "Operations Lead", "Brand Director", "Managing Director"][index],
        quote: "The team understood the environment, worked safely and delivered visuals that made our operation feel premium and credible.",
        order: index,
        visible: true
      }
    });
  }

  for (let index = 0; index < 8; index += 1) {
    await prisma.client.create({
      data: {
        name: ["North Ridge", "Apex", "Kopano", "Oreline", "Foundry Co", "Steelmark", "Civic Build", "MineCore"][index],
        website: "https://example.com",
        logoUrl: hero,
        order: index,
        visible: true
      }
    });
  }

  const settings = {
    companyName: "Sienwys",
    shortBrandStatement: "Industrial visuals with boardroom polish.",
    companyDescription:
      "Cinematic videography, photography, print artwork and marketing content for mining, industrial and corporate teams.",
    logo: "",
    darkLogo: "",
    lightLogo: "",
    favicon: "/favicon.ico",
    defaultOgImage: hero,
    contactEmail: "hello@sienwys.co.za",
    phone: "+27 00 000 0000",
    whatsapp: "+27 00 000 0000",
    address: "South Africa. Available for national industrial and corporate projects.",
    businessHours: "Monday to Friday, 08:00-17:00",
    socialLinks: "LinkedIn / Instagram / YouTube",
    showreelUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    heroPosterImage: hero,
    mapsUrl: "https://maps.google.com/?q=South%20Africa",
    defaultSeoTitle: "Sienwys | Industrial Videography, Photography, Prints and Marketing",
    defaultSeoDescription:
      "Cinematic videography, photography, print artwork and marketing content for mining, industrial and corporate sectors.",
    footerCopyright: `Copyright ${new Date().getFullYear()} Sienwys. All rights reserved.`,
    registrationInfo: "Demonstration content. Confirm registration details before production launch."
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
