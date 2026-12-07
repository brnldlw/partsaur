export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-black sm:text-4xl">{title}</h1>
      <div className="mt-6 flex flex-col gap-4 text-muted-foreground [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-foreground">
        {children}
      </div>
    </div>
  );
}
