/**
 * Tautan "/" hanya aktif persis di beranda; rute lain aktif untuk
 * dirinya sendiri dan turunannya (mis. /learn dan /learn/abjad).
 */
export function isActiveNavHref(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
