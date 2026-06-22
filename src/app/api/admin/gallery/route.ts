import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { galleryImageSchema } from "@/lib/validation";
import { getSupabaseAdmin, SUPABASE_BUCKET } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const images = await prisma.galleryImage.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ images });
}

// Add an image by URL (used after upload, or for external URLs).
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const json = await req.json();
  const parsed = galleryImageSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const count = await prisma.galleryImage.count();
  const image = await prisma.galleryImage.create({
    data: {
      url: parsed.data.url,
      alt: parsed.data.alt || "MAG Sports Arena",
      category: parsed.data.category,
      sortOrder: count,
    },
  });
  return NextResponse.json({ image });
}

export async function DELETE(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const image = await prisma.galleryImage.findUnique({ where: { id } });
  if (!image) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // If the file lives in our Supabase bucket, remove the object too.
  const supabase = getSupabaseAdmin();
  if (supabase && image.url.includes(`/${SUPABASE_BUCKET}/`)) {
    const path = image.url.split(`/${SUPABASE_BUCKET}/`)[1];
    if (path) await supabase.storage.from(SUPABASE_BUCKET).remove([path]);
  }

  await prisma.galleryImage.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
