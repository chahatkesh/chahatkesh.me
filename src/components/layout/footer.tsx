import VisitorCounter from "~/components/features/visitor-counter";
import Link from "next/link";

const footerLink =
  "el-focus-styles whitespace-nowrap rounded-sm transition-colors duration-200 hover:text-foreground";

const footerLinks = [
  { href: "/colophon", label: "Colophon" },
  { href: "/sitemap", label: "Sitemap" },
  { href: "/changelog", label: "Changelog" },
] as const;

const Footer = () => {
  return (
    <footer className="mt-12 w-full">
      <div className="container flex flex-col items-center pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div
          aria-hidden
          className="mb-4 h-px w-16 bg-gradient-to-r from-transparent via-muted-foreground/50 to-transparent"
        />

        <div className="flex w-full flex-col items-center gap-3 text-center text-sm text-muted-foreground md:flex-row md:justify-between md:gap-x-8 md:text-left">
          <p className="shrink-0">Made with care by Chahat</p>

          <nav
            aria-label="Footer"
            className="flex max-w-full flex-col items-center gap-2 sm:flex-row sm:flex-nowrap sm:justify-center sm:gap-x-3 md:justify-end"
          >
            <ul className="flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1">
              {footerLinks.map((link, index) => (
                <li key={link.href} className="flex items-center gap-x-3">
                  {index > 0 ? <span aria-hidden>•</span> : null}
                  <Link href={link.href} className={footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <span aria-hidden className="hidden sm:inline">
              •
            </span>
            <VisitorCounter />
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
