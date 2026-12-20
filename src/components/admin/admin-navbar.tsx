import SiteHeader from "~/components/layout/site-header";
import type { NavItemData } from "~/components/layout/nav/_nav-mock";

// Keep admin links out of the public header's client bundle.
const items: NavItemData[] = [
  { id: "admin-dashboard", label: "Dashboard", path: "/admin" },
  { id: "admin-habits", label: "Habits", path: "/admin/habits" },
  { id: "admin-gallery", label: "Gallery", path: "/admin/gallery" },
  { id: "admin-places", label: "Places", path: "/admin/places" },
  { id: "admin-watch", label: "Watch", path: "/admin/watch" },
  { id: "admin-gym", label: "Gym", path: "/admin/gym" },
  { id: "admin-files", label: "Files", path: "/admin/files" },
  { id: "admin-diagrams", label: "Diagrams", path: "/admin/diagrams" },
  { id: "admin-gists", label: "Gists", path: "/admin/gists" },
  { id: "admin-experience", label: "Experience", path: "/admin/experience" },
];

/** Admin navbar — same sticky chrome as the public navbar, with admin routes. */
export function AdminNavbar() {
  return <SiteHeader variant="admin" items={items} />;
}
