import Link from "next/link";

export default function NotFound() {
  return (
    <div className="stadium-bg flex min-h-[70vh] items-center justify-center">
      <div className="container-page text-center">
        <p className="text-7xl font-extrabold text-brand-400">404</p>
        <h1 className="mt-4 text-2xl font-bold text-ink">Page not found</h1>
        <p className="mt-2 text-ink-light">
          Looks like this play went out of bounds.
        </p>
        <Link href="/" className="btn-primary mt-8">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
