const links = [
  { href: "#graph", label: "Graph explorer" },
  { href: "#critical", label: "Critical services" },
  { href: "#paths", label: "Path finder" },
];

export function Sidebar() {
  return (
    <nav
      aria-label="Main"
      className="flex w-full flex-col gap-7 border-b border-neutral-200 bg-white p-4 text-neutral-900 md:sticky md:top-0 md:h-screen md:self-start md:overflow-y-auto md:w-60 md:border-b-0 md:border-r">
      <div className="flex items-center gap-3 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-900 font-bold text-white">
          DI
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-bold">Dependency</span>
          <span className="text-sm text-neutral-500">Intelligence</span>
        </div>
      </div>

      <ul className="flex flex-col gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="block rounded-lg px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900">
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-auto rounded-lg border border-neutral-200 p-3 text-xs">
        <span className="text-neutral-500">Graph database</span>
        <p className="mt-1 flex items-center gap-2 font-medium">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-neutral-900" />
          Apache Jena Fuseki
        </p>
      </div>
    </nav>
  );
}
