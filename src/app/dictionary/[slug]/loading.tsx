import { Container } from "@/components/ui/container";
import { SiteHeader } from "@/features/landing/ui/site-header";

/**
 * Status muat untuk detail huruf. Berfungsi sebagai boundary Suspense bagi
 * params dinamis dan menjaga kerangka halaman tetap stabil (header tidak
 * berkedip) saat navigasi antar-huruf.
 */
export default function DictionaryLetterLoading() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <Container className="pt-28 pb-20 md:pt-32">
          <div className="h-5 w-32 animate-pulse rounded-pill bg-surface-2" />

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start">
            <div
              aria-hidden="true"
              className="aspect-[4/3] w-full animate-pulse rounded-panel bg-surface-2"
            />

            <div className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-7">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-3">
                  <div className="h-4 w-24 animate-pulse rounded-pill bg-surface-2" />
                  <div className="h-20 w-20 animate-pulse rounded-card bg-surface-2 md:h-24 md:w-24" />
                </div>
                <div className="h-7 w-28 animate-pulse rounded-pill bg-surface-2" />
              </div>

              <div className="mt-8 space-y-3">
                <div className="h-4 w-40 animate-pulse rounded-pill bg-surface-2" />
                <div className="h-4 w-full max-w-md animate-pulse rounded-pill bg-surface-2" />
                <div className="h-4 w-2/3 max-w-sm animate-pulse rounded-pill bg-surface-2" />
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <div className="h-12 w-44 animate-pulse rounded-control bg-surface-2" />
                <div className="h-12 w-52 animate-pulse rounded-control bg-surface-2" />
              </div>
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}
