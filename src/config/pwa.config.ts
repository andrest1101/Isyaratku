/**
 * Konfigurasi PWA (F14). Warna disamakan dengan token di globals.css.
 * `themeColor` disinkronkan dengan tema aktif lewat `ThemeColorSync`; manifest
 * hanya bisa menyimpan satu warna, jadi memakai nilai tema terang.
 * Nama cache di sini harus sama dengan `public/sw.js`.
 */
export const pwaConfig = {
  cacheName: "isyaratku-static-v1",
  themeColor: {
    light: "#f6f3ec",
    dark: "#14120f",
  },
  backgroundColor: "#f6f3ec",
  icon192: "/icons/icon-192.png",
  icon512: "/icons/icon-512.png",
  iconMaskable512: "/icons/icon-maskable-512.png",
  appleTouchIcon: "/icons/apple-touch-icon.png",
} as const;
