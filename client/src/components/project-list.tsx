import { Plus, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Project } from '@shared/schema';
import { siteTypes } from '@shared/schema';

interface ProjectListProps {
  projects: Project[];
  loading: boolean;
  onProjectClick: (project: Project) => void;
  onCreateClick: () => void;
}

const siteTypeLabels: Record<typeof siteTypes[number], string> = {
  interior: 'Interior',
  house: 'House',
  commercial: 'Commercial',
  industrial: 'Industrial',
  outdoor: 'Outdoor',
  construction: 'Construction',
  sewer: 'Sewer',
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
  });
}

export function ProjectList({ projects, loading, onProjectClick, onCreateClick }: ProjectListProps) {
  if (loading) {
    return (
      <div className="p-4 space-y-4 pb-20">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-14rem)] px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <MapPin className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold mb-2" data-testid="text-empty-title">No Projects Yet</h2>
        <p className="text-sm text-muted-foreground mb-6" data-testid="text-empty-description">
          Create your first project to start tracking construction progress
        </p>
        <Button onClick={onCreateClick} data-testid="button-create-first">
          <Plus className="w-4 h-4 mr-2" />
          Create Project
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-24">
      {projects.map((project) => (
        <Card 
          key={project.id}
          className="cursor-pointer hover-elevate active-elevate-2 overflow-visible"
          onClick={() => onProjectClick(project)}
          data-testid={`card-project-${project.id}`}
        >
          <CardContent className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-semibold leading-tight" data-testid={`text-project-name-${project.id}`}>
                {project.name}
              </h3>
              <Badge variant="secondary" className="shrink-0">
                {siteTypeLabels[project.siteType]}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 shrink-0" />
              <span className="text-xs line-clamp-1">
                {project.address}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Updated {formatDate(project.updatedAt)}</span>
            </div>
          </CardContent>
        </Card>
      ))}
      
      <Button
        onClick={onCreateClick}
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg"
        size="icon"
        data-testid="button-create-project"
      >
        <Plus className="w-6 h-6" />
      </Button>
    </div>
  );
}
