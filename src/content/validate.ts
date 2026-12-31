import { aboutContentSchema } from "@/content/id/about.schema";
import { aboutContent } from "@/content/id/about";
import { cameraContentSchema } from "@/content/id/camera.schema";
import { cameraContent } from "@/content/id/camera";
import { commonContentSchema } from "@/content/id/common.schema";
import { conversationContentSchema } from "@/content/id/conversation.schema";
import { conversationContent } from "@/content/id/conversation";
import { commonContent } from "@/content/id/common";
import { dictionaryContentSchema } from "@/content/id/dictionary.schema";
import { dictionaryContent } from "@/content/id/dictionary";
import { emergencyContentSchema } from "@/content/id/emergency.schema";
import { emergencyContent } from "@/content/id/emergency";
import { gameContentSchema } from "@/content/id/game.schema";
import { gameContent } from "@/content/id/game";
import { guideContentSchema } from "@/content/id/guide.schema";
import { guideContent } from "@/content/id/guide";
import { landingContentSchema } from "@/content/id/landing.schema";
import { landingContent } from "@/content/id/landing";
import { learnContentSchema } from "@/content/id/learn.schema";
import { learnContent } from "@/content/id/learn";
import { lettersContentSchema } from "@/content/id/letters.schema";
import { lettersContent } from "@/content/id/letters";
import { privacyContentSchema } from "@/content/id/about.schema";
import { privacyContent } from "@/content/id/privacy";
import { settingsContentSchema } from "@/content/id/settings.schema";
import { settingsContent } from "@/content/id/settings";
import { siteContentSchema } from "@/content/id/site.schema";
import { siteContent } from "@/content/id/site";
import { textToSignContentSchema } from "@/content/id/text-to-sign.schema";
import { textToSignContent } from "@/content/id/text-to-sign";
import { translatorContentSchema } from "@/content/id/translator.schema";
import { translatorContent } from "@/content/id/translator";

/**
 * Validasi Zod untuk seluruh konten UI. Dipanggil dari Server Component agar
 * skema Zod tidak ikut ke bundle klien; unit test memvalidasi konten yang sama.
 */
export function validateSiteContent(): void {
  siteContentSchema.parse(siteContent);
  commonContentSchema.parse(commonContent);
  landingContentSchema.parse(landingContent);
  cameraContentSchema.parse(cameraContent);
  translatorContentSchema.parse(translatorContent);
  learnContentSchema.parse(learnContent);
  lettersContentSchema.parse(lettersContent);
  dictionaryContentSchema.parse(dictionaryContent);
  emergencyContentSchema.parse(emergencyContent);
  settingsContentSchema.parse(settingsContent);
  guideContentSchema.parse(guideContent);
  aboutContentSchema.parse(aboutContent);
  privacyContentSchema.parse(privacyContent);
  textToSignContentSchema.parse(textToSignContent);
  conversationContentSchema.parse(conversationContent);
  gameContentSchema.parse(gameContent);
}
