import { siteConfig } from "@/config/site";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="font-display text-4xl font-bold tracking-tight">{siteConfig.name}</h1>
      <p className="text-lg">{siteConfig.tagline}</p>
    </main>
  );
}
