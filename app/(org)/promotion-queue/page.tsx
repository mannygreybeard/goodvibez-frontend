import { getOrgContext } from "@/lib/org-context";
import { getPendingPromotions } from "@/lib/api-client";
import { PromotionQueueView } from "@/components/promotions/promotion-queue-view";

export default async function PromotionQueuePage() {
  const org = await getOrgContext();
  const projects = await getPendingPromotions(org.slug);

  return <PromotionQueueView projects={projects} />;
}
