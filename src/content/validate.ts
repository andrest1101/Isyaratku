import { commonContentSchema } from "@/content/id/common.schema";
import { landingContentSchema } from "@/content/id/landing.schema";
import { siteContentSchema } from "@/content/id/site.schema";
import { commonContent } from "@/content/id/common";
import { landingContent } from "@/content/id/landing";
import { siteContent } from "@/content/id/site";
import { cameraContentSchema } from "@/content/id/camera.schema";
import { cameraContent } from "@/content/id/camera";
import { translatorContentSchema } from "@/content/id/translator.schema";
import { translatorContent } from "@/content/id/translator";

/**
 * Validasi Zod untuk konten yang dipakai landing. Dipanggil dari Server
 * Component agar skema Zod tidak ikut ke bundle klien; unit test juga
 * memvalidasi konten yang sama.
 */
export function validateSiteContent(): void {
  siteContentSchema.parse(siteContent);
  commonContentSchema.parse(commonContent);
  landingContentSchema.parse(landingContent);
  cameraContentSchema.parse(cameraContent);
  translatorContentSchema.parse(translatorContent);
}
