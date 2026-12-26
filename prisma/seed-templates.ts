import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const seeds = [
  {
    id: "tpl-classic-gold",
    name: "Classic Gold",
    envelopeColor: "#a8842c",
    cardBgColor: "#fffdf6",
    accentColor: "#a8842c",
    waxColor: "#a8324a",
    nameFont: "playfair",
    coupleArtStyle: "svg",
  },
  {
    id: "tpl-blush-romance",
    name: "Blush Romance",
    envelopeColor: "#c07a92",
    cardBgColor: "#fffafc",
    accentColor: "#c07a92",
    waxColor: "#8e4a5e",
    nameFont: "great-vibes",
    coupleArtStyle: "svg",
  },
  {
    id: "tpl-midnight-luxe",
    name: "Midnight Luxe",
    envelopeColor: "#3a3a44",
    cardBgColor: "#15151a",
    accentColor: "#d8c49a",
    waxColor: "#d8c49a",
    nameFont: "cinzel",
    coupleArtStyle: "svg",
  },
];

async function main() {
  for (const s of seeds) {
    await prisma.cardTemplate.upsert({
      where: { id: s.id },
      update: {},
      create: s,
    });
  }
  console.log("Templates seeded:", seeds.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
