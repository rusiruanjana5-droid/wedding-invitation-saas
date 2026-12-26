import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const weddingDate = new Date();
  weddingDate.setMonth(weddingDate.getMonth() + 6);
  weddingDate.setHours(16, 30, 0, 0);

  const invitation = await prisma.invitation.upsert({
    where: { slug: "aisha-ruwan-2027" },
    update: {},
    create: {
      slug: "aisha-ruwan-2027",
      brideName: "Aisha",
      groomName: "Ruwan",
      weddingDate,
      venueName: "The Grand Ballroom",
      venueAddress: "42 Galle Road, Colombo 03, Sri Lanka",
      mapsUrl: "https://maps.google.com/?q=Galle+Road+Colombo",
      theme: "classic-gold",
      message: "Together with their families, request the honour of your presence.",
      bgType: "gradient",
      bgColor: "#faf5e9",
      bgColor2: "#f1e6cf",
      envelopeColor: "#a8842c",
      waxColor: "#a8324a",
      waxText: "AR",
      nameFont: "playfair",
      fx: "petals",
      coverImageUrl: "https://picsum.photos/seed/wedding1/1200/800",
      gallery: {
        create: [
          { url: "https://picsum.photos/seed/wed1/800/600", caption: "Engagement shoot", sortOrder: 0 },
          { url: "https://picsum.photos/seed/wed2/800/600", caption: "Save the date", sortOrder: 1 },
          { url: "https://picsum.photos/seed/wed3/800/600", caption: "Venue preview", sortOrder: 2 },
          { url: "https://picsum.photos/seed/wed4/800/600", caption: "Details", sortOrder: 3 },
        ],
      },
      timeline: {
        create: [
          { title: "Guest Arrival", time: "03:30 PM", description: "Please arrive early to find your seat.", sortOrder: 0 },
          { title: "Ceremony", time: "04:30 PM", description: "The wedding ceremony.", sortOrder: 1 },
          { title: "Cocktail Hour", time: "05:30 PM", description: "Drinks and canapés in the garden.", sortOrder: 2 },
          { title: "Dinner & Speeches", time: "07:00 PM", description: "Dinner followed by speeches.", sortOrder: 3 },
          { title: "First Dance", time: "09:00 PM", description: "The couple's first dance.", sortOrder: 4 },
        ],
      },
    },
  });

  console.log("Seeded invitation:", invitation.slug);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
