import { notFound } from "next/navigation";
import Link from "next/link";
import { Github, ThumbsUp, User } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getPromotionReview } from "@/lib/api-client";
import { ScoreBadges } from "@/components/projects/score-badges";
import { PromotionReviewActions } from "@/components/promotions/promotion-review-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ScoreBadge } from "@/lib/mock-data";

interface ReviewPageProps {
  params: Promise<{ id: string }>;
}

function scoresToBadges(scores: {
  security_score: number | null;
  pipeline_score: number | null;
  community_score: number | null;
  composite_score: number | null;
}): ScoreBadge[] {
  const items: ScoreBadge[] = [];
  if (scores.composite_score != null) {
    items.push({
      type: "composite",
      label: "Composite",
      value: Math.round(scores.composite_score),
      max: 100,
      color: "green",
    });
  }
  if (scores.security_score != null) {
    items.push({
      type: "security",
      label: "Security",
      value: Math.round(scores.security_score),
      max: 100,
      color: "rose",
    });
  }
  if (scores.pipeline_score != null) {
    items.push({
      type: "pipeline",
      label: "Pipeline",
      value: Math.round(scores.pipeline_score),
      max: 100,
      color: "blue",
    });
  }
  if (scores.community_score != null) {
    items.push({
      type: "community",
      label: "Community",
      value: Math.round(scores.community_score),
      max: 100,
      color: "amber",
    });
  }
  return items;
}

export default async function PromotionReviewPage({ params }: ReviewPageProps) {
  const { id } = await params;
  const org = await getOrgContext();
  const queuePath = "/promotion-queue";

  let review;
  try {
    review = await getPromotionReview(org.slug, id);
  } catch {
    notFound();
  }

  const { project, promotion, scores, security_summary } = review;
  const scoreBadges = scoresToBadges(scores);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href={queuePath}>← Back to queue</Link>
        </Button>
        <Badge variant="warning">Pending Review</Badge>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
        <p className="mt-1 text-muted-foreground">{project.description}</p>
        {project.github_repo ? (
          <a
            href={`https://github.com/${project.github_repo}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-vibe-blue hover:underline"
          >
            <Github className="h-4 w-4" />
            {project.github_repo}
          </a>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <User className="h-4 w-4" />
            {project.owner_name}
          </span>
          <span className="flex items-center gap-1">
            <ThumbsUp className="h-4 w-4" />
            {project.thumbs_up} up · {project.thumbs_down} down
          </span>
          {promotion.requested_at ? (
            <span>Requested {new Date(promotion.requested_at).toLocaleDateString()}</span>
          ) : null}
        </div>
      </div>

      {scoreBadges.length > 0 ? <ScoreBadges scores={scoreBadges} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tags</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {project.tags.length > 0 ? (
              project.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No tags</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Security</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Score</span>
              <span>{security_summary.score ?? "—"}</span>
            </div>
            {security_summary.finding_counts ? (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Findings</span>
                <span>
                  {Object.values(security_summary.finding_counts).reduce((a, b) => a + b, 0)}
                </span>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <PromotionReviewActions
        orgSlug={org.slug}
        projectId={project.id}
        projectName={project.name}
        queuePath={queuePath}
      />
    </div>
  );
}
