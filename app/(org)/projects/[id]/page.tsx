import { notFound } from "next/navigation";
import { Github, ThumbsUp, User } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import {
  getProject,
  getDeployments,
  getFileTree,
  getProjectScores,
  getProjectSecurity,
} from "@/lib/api-client";
import { getProjectScores as buildScoreBadges } from "@/lib/mock-data";
import { ScoreBadges } from "@/components/projects/score-badges";
import { CodeBrowser } from "@/components/projects/code-browser";
import { ArgoCdStatus } from "@/components/projects/argocd-status";
import { WorkflowRunsPanel } from "@/components/projects/workflow-runs-panel";
import { ProjectDeleteButton } from "@/components/projects/project-delete-button";
import { ProjectVoteSection } from "@/components/app-library/project-vote-section";
import { ProjectSecurityTab } from "@/components/projects/project-security-tab";
import { ProjectGradesTab } from "@/components/projects/project-grades-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProjectScoresResponse, ProjectSecurityResponse } from "@/lib/api-create-client";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

const emptyScores: ProjectScoresResponse = {
  current: {
    security_score: null,
    pipeline_score: null,
    community_score: null,
    composite_score: null,
  },
  history: [],
};

const emptySecurity = (project: { id: string; name: string }): ProjectSecurityResponse => ({
  project_id: project.id,
  project_name: project.name,
  submission_id: null,
  scanned_at: null,
  security_score: null,
  composite_score: null,
  findings: [],
  agent_report_markdown:
    "# Security Report\n\nNo scan data yet. Submit or re-submit the project to run security scans.",
  report: {},
});

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const org = await getOrgContext();
  const project = await getProject(org.slug, id);

  if (!project) notFound();

  const isOwner = project.is_owner === true;

  const [deployments, files, scoresResult, securityResult] = await Promise.all([
    isOwner ? getDeployments(org.slug, id) : Promise.resolve([]),
    isOwner ? getFileTree(org.slug, id) : Promise.resolve([]),
    getProjectScores(org.slug, id).catch(() => emptyScores),
    getProjectSecurity(org.slug, id).catch(() => emptySecurity(project)),
  ]);

  const scores = buildScoreBadges(project);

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
          <ProjectSecurityTab security={securityResult} />
        </TabsContent>

        {isOwner && (
          <TabsContent value="code">
            <CodeBrowser orgSlug={org.slug} projectId={id} files={files} />
          </TabsContent>
        )}

        {isOwner && (
          <TabsContent value="deployments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Cluster Status (ArgoCD)</CardTitle>
              </CardHeader>
              <CardContent>
                <ArgoCdStatus deployments={deployments} />
              </CardContent>
            </Card>
            <WorkflowRunsPanel
              orgSlug={org.slug}
              projectId={id}
              githubRepo={project.github_repo}
            />
          </TabsContent>
        )}

        <TabsContent value="grades" className="space-y-4">
          <ProjectGradesTab scores={scoresResult} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
