import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SERVICES = [
  {
    name: "Football With Lights",
    slug: "football-with-lights",
    description: "Book our turf to play a game of football under floodlights.",
    durationMin: 60,
    price: 2800,
    hasLights: true,
  },
  {
    name: "Football Without Lights",
    slug: "football-without-lights",
    description: "Book our turf for a game of football during daytime.",
    durationMin: 60,
    price: 2400,
    hasLights: false,
  },
  {
    name: "Cricket With Lights",
    slug: "cricket-with-lights",
    description: "Box cricket on our professional pitch under floodlights.",
    durationMin: 60,
    price: 2800,
    hasLights: true,
  },
  {
    name: "Cricket Without Lights",
    slug: "cricket-without-lights",
    description: "Box cricket on our professional pitch during daytime.",
    durationMin: 60,
    price: 2400,
    hasLights: false,
  },
];

const GALLERY = [
  {
    url: "https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=1600&q=80",
    alt: "Football turf under floodlights",
    category: "hero",
    sortOrder: 0,
  },
  {
    url: "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=1600&q=80",
    alt: "Players on green turf",
    category: "gallery",
    sortOrder: 1,
  },
  {
    url: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1600&q=80",
    alt: "Cricket pitch",
    category: "gallery",
    sortOrder: 2,
  },
  {
    url: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1600&q=80",
    alt: "Night match under lights",
    category: "gallery",
    sortOrder: 3,
  },
  {
    url: "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=1600&q=80",
    alt: "Football close up",
    category: "gallery",
    sortOrder: 4,
  },
  {
    url: "https://images.unsplash.com/photo-1487466365202-1afdb86c764e?auto=format&fit=crop&w=1600&q=80",
    alt: "Arena floodlights",
    category: "gallery",
    sortOrder: 5,
  },
];

async function main() {
  console.log("🌱 Seeding database...");

  // Services
  for (const s of SERVICES) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }
  console.log(`✅ Seeded ${SERVICES.length} services`);

  // Gallery
  const existing = await prisma.galleryImage.count();
  if (existing === 0) {
    await prisma.galleryImage.createMany({ data: GALLERY });
    console.log(`✅ Seeded ${GALLERY.length} gallery images`);
  } else {
    console.log("ℹ️  Gallery already has images, skipping.");
  }

  // Settings
  await prisma.setting.upsert({
    where: { key: "slot_capacity" },
    update: {},
    create: { key: "slot_capacity", value: "2" },
  });

  // Admin user
  const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: "ADMIN", passwordHash },
      create: {
        email: adminEmail,
        name: "MAG Admin",
        role: "ADMIN",
        passwordHash,
      },
    });
    console.log(`✅ Admin user ready: ${adminEmail}`);
  } else {
    console.log(
      "⚠️  ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin creation."
    );
  }

  console.log("🎉 Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
