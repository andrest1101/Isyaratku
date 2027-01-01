import { Container } from "@/components/ui/container";
import { SiteHeader } from "@/features/landing/ui/site-header";

/**
 * Status muat untuk pemain latihan huruf. Menjaga kerangka halaman dan
 * progres langkah tetap stabil saat berpindah antar-pelajaran.
 */
export default function LessonLoading() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <Container className="pt-28 pb-20 md:pt-32">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="w-full max-w-md space-y-3">
              <div className="h-4 w-24 animate-pulse rounded-pill bg-surface-2" />
              <div className="h-10 w-3/4 animate-pulse rounded-card bg-surface-2 md:h-14" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {[0, 1, 2].map((step) => (
              <div
                key={step}
                className="h-14 animate-pulse rounded-card border-2 border-border bg-surface-2"
              />
            ))}
          </div>

          <div className="mt-8 rounded-panel border border-border bg-surface p-5 shadow-card md:p-8">
            <div className="mx-auto h-64 w-full max-w-md animate-pulse rounded-panel bg-surface-2 md:h-80" />
            <div className="mx-auto mt-6 h-4 w-2/3 animate-pulse rounded-pill bg-surface-2" />
            <div className="mx-auto mt-3 h-4 w-1/2 animate-pulse rounded-pill bg-surface-2" />
            <div className="mt-8 flex justify-center gap-3">
              <div className="h-12 w-40 animate-pulse rounded-control bg-surface-2" />
              <div className="h-12 w-32 animate-pulse rounded-control bg-surface-2" />
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}
