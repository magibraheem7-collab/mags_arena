import Logo from "@/components/Logo";

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="stadium-bg min-h-[calc(100vh-4rem)]">
      <div className="container-page flex items-center justify-center py-16">
        <div className="card w-full max-w-md p-8">
          <div className="mb-6 flex justify-center">
            <Logo />
          </div>
          <h1 className="text-center text-2xl font-extrabold text-ink">
            {title}
          </h1>
          <p className="mt-1 text-center text-sm text-ink-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
