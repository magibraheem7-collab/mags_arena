import { prisma } from "@/lib/prisma";

export async function getGalleryImages() {
  try {
    return await prisma.galleryImage.findMany({
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
}

export async function getActiveServices() {
  try {
    return await prisma.service.findMany({
      where: { active: true },
      orderBy: { price: "desc" },
    });
  } catch {
    return [];
  }
}
