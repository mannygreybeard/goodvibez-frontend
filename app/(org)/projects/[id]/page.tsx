import { notFound } from "next/navigation";
import { Github, ThumbsUp, User } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getProject } from "@/lib/api-client";
import { getProjectScores as buildScoreBadges } from "@/lib/mock-data";
import { ScoreBadges } from "@/components/projects/score-badges";
import { ProjectDeleteButton } from "@/components/projects/project-delete-button";
import { ProjectVoteSection } from "@/components/app-library/project-vote-section";
import { PromotionOwnerActions } from "@/components/promotions/promotion-owner-actions";
import { ProjectSecurityTabLoader } from "@/components/projects/project-security-tab-loader";
import { ProjectGradesTabLoader } from "@/components/projects/project-grades-tab-loader";
import { ProjectCodeTabLoader } from "@/components/projects/project-code-tab-loader";
import { ProjectDeploymentsTabLoader } from "@/components/projects/project-deployments-tab-loader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const org = await getOrgContext();
  const project = await getProject(org.slug, id);

  if (!project) notFound();

  const isOwner = project.is_owner === true;
  const scores = buildScoreBadges(project);
  const promotionFailures = project.promotion_eligibility?.failures ?? [];
  const showPromotionStatus =
    isOwner &&
    (project.status === "promotion_pending" ||
      project.status === "promotion_denied" ||
      project.status === "promoted" ||
      promotionFailures.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
            {project.org_approved && <Badge variant="success">Org Approved</Badge>}
            {isOwner && project.status === "promotion_pending" && (
              <Badge variant="warning">Pending Review</Badge>
            )}
            {isOwner && project.status === "promotion_denied" && (
              <Badge variant="destructive">Denied</Badge>
            )}
            {isOwner && project.status === "promoted" && (
              <Badge variant="success">Promoted</Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isOwner ? <PromotionOwnerActions orgSlug={org.slug} project={project} /> : null}
            {project.can_delete ? (
              <ProjectDeleteButton
                orgSlug={org.slug}
                projectId={project.id}
                projectName={project.name}
              />
            ) : null}
          </div>
        </div>
        <p className="mt-1 text-muted-foreground">{project.description}</p>
        {showPromotionStatus ? (
          <div className="mt-3 space-y-3">
            {project.status === "promotion_denied" && project.pending_denial_notes ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm">
                <p className="font-medium text-destructive">Approver feedback</p>
                <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                  {project.pending_denial_notes}
                </p>
              </div>
            ) : null}
            {project.status === "active" && promotionFailures.length > 0 ? (
              <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Promotion requirements not met</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {promotionFailures.map((failure) => (
                    <li key={failure.field}>
                      {failure.field}: need {failure.required}
                      {failure.actual != null ? `, have ${failure.actual}` : " (no score yet)"}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {project.status === "promotion_pending" ? (
              <p className="text-sm text-muted-foreground">
                Your promotion request is with the approvers. You will be notified if changes are
                needed.
              </p>
            ) : null}
          </div>
        ) : null}
        {project.github_repo && (
          <a
            href={`https://github.com/${project.github_repo}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-vibe-blue hover:underline"
          >
            <Github className="h-4 w-4" />
            {project.github_repo}
          </a>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <User className="h-4 w-4" />
            {project.owner}
          </span>
          <span className="flex items-center gap-1">
            <ThumbsUp className="h-4 w-4" />
            {project.thumbs_up} up
          </span>
          <span>Updated {new Date(project.updated_at).toLocaleDateString()}</span>
        </div>
        <div className="mt-4">
          <ProjectVoteSection
            orgSlug={org.slug}
            projectId={project.id}
            isOwner={isOwner}
            thumbsUp={project.thumbs_up}
            thumbsDown={project.thumbs_down}
            userVote={project.user_vote}
          />
        </div>
      </div>

      <ScoreBadges scores={scores} />

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          {isOwner && <TabsTrigger value="code">Code</TabsTrigger>}
          {isOwner && <TabsTrigger value="deployments">Deployment</TabsTrigger>}
          <TabsTrigger value="grades">Grades</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tags</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {project.tags.length > 0 ? (
                  project.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No repository tags yet</p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Slug</span>
                  <span className="font-mono">{project.slug}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span>{new Date(project.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pipeline</span>
                  <Badge variant={project.pipeline_status === "success" ? "success" : "warning"}>
                    {project.pipeline_status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
          {project.readme ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">README</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-[32rem] overflow-y-auto rounded-md border bg-muted/30 p-4 text-sm leading-relaxed whitespace-pre-wrap">
                  {project.readme}
                </div>
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        <TabsContent value="security">
          <ProjectSecurityTabLoader
            orgSlug={org.slug}
            projectId={id}
            projectName={project.name}
          />
        </TabsContent>

        {isOwner && (
          <TabsContent value="code">
            <ProjectCodeTabLoader orgSlug={org.slug} projectId={id} />
          </TabsContent>
        )}

        {isOwner && (
          <TabsContent value="deployments">
            <ProjectDeploymentsTabLoader
              orgSlug={org.slug}
              projectId={id}
              githubRepo={project.github_repo}
            />
          </TabsContent>
        )}

        <TabsContent value="grades">
          <ProjectGradesTabLoader orgSlug={org.slug} projectId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
