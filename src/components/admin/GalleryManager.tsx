"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { Upload, Link2, Trash2, Loader2, ImagePlus, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type GalleryImage = {
  id: string;
  url: string;
  alt: string;
  category: string;
  sortOrder: number;
};

export default function GalleryManager() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [category, setCategory] = useState<"gallery" | "hero">("gallery");
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/gallery");
      const data = await res.json();
      if (!res.ok) throw new Error();
      setImages(data.images);
    } catch {
      toast.error("Failed to load images");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addByUrl() {
    if (!urlInput.trim()) return;
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput.trim(), category }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setImages((p) => [...p, data.image]);
      setUrlInput("");
      toast.success("Image added");
    } catch (e: any) {
      toast.error(e.message || "Could not add image");
    }
  }

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const up = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const updata = await up.json();
      if (!up.ok) throw new Error(updata.error);

      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: updata.url, category }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setImages((p) => [...p, data.image]);
      toast.success("Image uploaded");
    } catch (e: any) {
      toast.error(e.message || "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function remove(id: string) {
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/gallery?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setImages((p) => p.filter((i) => i.id !== id));
      toast.success("Image removed");
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Add controls */}
      <div className="card p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm font-semibold text-ink">Add to:</span>
          {(["gallery", "hero"] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold capitalize transition",
                category === c
                  ? "bg-brand text-ink"
                  : "bg-gray-100 text-ink-light hover:bg-gray-200"
              )}
            >
              {c === "hero" ? "Hero (homepage banner)" : "Gallery"}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Upload */}
          <div>
            <label className="label flex items-center gap-1.5">
              <Upload className="h-4 w-4" /> Upload from device
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUpload(f);
              }}
              className="block w-full text-sm text-ink-light file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-ink-light"
            />
            {uploading && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading…
              </p>
            )}
            <p className="mt-1.5 text-xs text-ink-muted">
              Max 5MB. Requires Supabase storage configured.
            </p>
          </div>

          {/* By URL */}
          <div>
            <label className="label flex items-center gap-1.5">
              <Link2 className="h-4 w-4" /> Or add by image URL
            </label>
            <div className="flex gap-2">
              <input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://…/photo.jpg"
                className="input py-2 text-sm"
              />
              <button onClick={addByUrl} className="btn-dark shrink-0 px-4 py-2">
                Add
              </button>
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              Works without storage — paste any public image link.
            </p>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 p-12 text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading images…
        </div>
      ) : images.length === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center">
          <ImagePlus className="h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm text-ink-muted">
            No images yet. Add some above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-gray-100 bg-gray-50"
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="(max-width:768px) 50vw, 25vw"
                className="object-cover"
              />
              {img.category === "hero" && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand px-2 py-1 text-[10px] font-bold text-ink">
                  <Star className="h-3 w-3 fill-ink" /> HERO
                </span>
              )}
              <button
                onClick={() => remove(img.id)}
                disabled={deleting === img.id}
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-red-600 opacity-0 shadow transition group-hover:opacity-100 disabled:opacity-50"
                title="Delete"
              >
                {deleting === img.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
