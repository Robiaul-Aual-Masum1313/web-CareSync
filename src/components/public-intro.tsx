export function PublicIntro({ title, accent, children }: {
  title: string; accent: string; children: React.ReactNode;
}) {
  return (
    <div className="mb-9 max-w-3xl">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
        {title} <span className="font-display text-[1.12em] font-normal text-primary italic">{accent}</span>
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">{children}</p>
    </div>
  );
}
