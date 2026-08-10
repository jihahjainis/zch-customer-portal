export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterProps {
  companyName: string;
  year?: number;
  links?: FooterLink[];
}

/** Reusable, configurable page footer — same idea as `Header`. */
export default function Footer({
  companyName,
  year = new Date().getFullYear(),
  links = [],
}: FooterProps) {
  return (
    <footer className="flex flex-col items-center gap-2 border-t border-neutral-200 px-6 py-4 text-sm text-neutral-500 sm:flex-row sm:justify-between dark:border-neutral-800">
      <span>
        © {year} {companyName}. All rights reserved.
      </span>
      {links.length > 0 ? (
        <nav className="flex gap-4">
          {links.map((link, index) => (
            <a
              key={`${link.href}-${index}`}
              href={link.href}
              className="hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>
      ) : null}
    </footer>
  );
}
