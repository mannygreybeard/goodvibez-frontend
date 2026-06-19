import { notFound } from "next/navigation";
import { Github, ThumbsUp, User } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import {
  getProject,
  getDeployments,
  getFileTree,
} from "@/lib/api-client";
import { getProjectScores } from "@/lib/mock-data";
import { ScoreBadges } from "@/components/projects/score-badges";
import { CodeBrowser } from "@/components/projects/code-browser";
import { ArgoCdStatus } from "@/components/projects/argocd-status";
import { ProjectDeleteButton } from "@/components/projects/project-delete-button";
import { ProjectVoteSection } from "@/components/app-library/project-vote-section";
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

  const [deployments, files] = await Promise.all([
    isOwner ? getDeployments(org.slug, id) : Promise.resolve([]),
    isOwner ? getFileTree(org.slug, id) : Promise.resolve([]),
  ]);

  const scores = getProjectScores(project);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
            {project.org_approved && <Badge variant="success">Org Approved</Badge>}
          </div>
          {project.can_delete && (
            <ProjectDeleteButton
              orgSlug={org.slug}
              projectId={project.id}
              projectName={project.name}
            />
          )}
        </div>
        <p className="mt-1 text-muted-foreground">{project.description}</p>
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
          {isOwner && <TabsTrigger value="code">Code</TabsTrigger>}
          {isOwner && <TabsTrigger value="deployments">Deployment</TabsTrigger>}
          {isOwner && <TabsTrigger value="grades">Grades</TabsTrigger>}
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

        {isOwner && (
          <TabsContent value="code">
            <CodeBrowser orgSlug={org.slug} projectId={id} files={files} />
          </TabsContent>
        )}

        {isOwner && (
          <TabsContent value="deployments">
            <ArgoCdStatus deployments={deployments} />
          </TabsContent>
        )}

        {isOwner && (
          <TabsContent value="grades" className="space-y-4">
          <ScoreBadges scores={scores} />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Grade History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { date: "2026-06-14", pipeline: 95, community: 94, composite: 95 },
                  { date: "2026-06-10", pipeline: 88, community: 82, composite: 88 },
                  { date: "2026-06-01", pipeline: 72, community: 60, composite: 72 },
                ].map((grade) => (
                  <div
                    key={grade.date}
                    className="flex items-center justify-between rounded-lg border px-4 py-3 text-sm"
                  >
                    <span className="text-muted-foreground">{grade.date}</span>
                    <div className="flex gap-4">
                      <span>Pipeline: <strong className="text-vibe-green">{grade.pipeline}</strong></span>
                      <span>Community: <strong className="text-vibe-blue">{grade.community}</strong></span>
                      <span>Composite: <strong>{grade.composite}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
