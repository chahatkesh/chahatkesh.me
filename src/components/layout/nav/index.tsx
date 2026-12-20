"use client";

import MobileNav from "./mobile-nav";
import NavList from "./nav-list";
import {
  isAdminNavActive,
  isPublicNavActive,
  navData,
  type NavItemData,
} from "./_nav-mock";

export type NavbarVariant = "public" | "admin";

interface NavbarProps {
  items?: NavItemData[];
  variant?: NavbarVariant;
}

const Navbar = ({ variant = "public", items = navData }: NavbarProps) => {
  const isActive = variant === "admin" ? isAdminNavActive : isPublicNavActive;

  return (
    <nav
      className="mr-[max(0px,calc(4.25rem+env(safe-area-inset-right)-(100vw-100%)/2))] flex h-14 items-center justify-end gap-4"
      role="navigation"
      aria-label={variant === "admin" ? "Admin navigation" : "Main"}
    >
      <div
        className={variant === "admin" ? "hidden lg:block" : "hidden sm:block"}
      >
        <NavList items={items} isActive={isActive} />
      </div>

      <div className={variant === "admin" ? "lg:hidden" : "sm:hidden"}>
        <MobileNav items={items} isActive={isActive} />
      </div>
    </nav>
  );
};

export default Navbar;
