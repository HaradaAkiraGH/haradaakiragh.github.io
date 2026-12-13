export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="space-y-1.5">
      <h1 className="ui-title">{title}</h1>
      <p className="max-w-prose text-sm leading-relaxed text-gray-300">{description}</p>
    </header>
  );
}
