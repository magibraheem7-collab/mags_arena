import GalleryManager from "@/components/admin/GalleryManager";

export const dynamic = "force-dynamic";

export default function AdminGalleryPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-ink">Home Page Images</h2>
        <p className="text-sm text-ink-light">
          Manage the hero banner and gallery images shown on the home page.
          Changes appear on the site within a minute.
        </p>
      </div>
      <GalleryManager />
    </div>
  );
}
