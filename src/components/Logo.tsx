import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({
  className,
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)}>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-ink shadow-[0_6px_18px_-6px_rgba(216,240,0,0.9)] transition-transform group-hover:scale-105">
        <span className="text-lg font-extrabold tracking-tighter">M</span>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-lg font-extrabold tracking-tight",
            light ? "text-white" : "text-ink"
          )}
        >
          MAG <span className="text-brand-500">Sports</span>
        </span>
        <span
          className={cn(
            "text-[10px] font-semibold uppercase tracking-[0.2em]",
            light ? "text-white/60" : "text-ink-muted"
          )}
        >
          Arena · Hyderabad
        </span>
      </span>
    </Link>
  );
}
