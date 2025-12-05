import { useState, useRef, useEffect, useCallback } from 'react';
import { Plus, MapPin, Clock } from 'lucide-react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { mapStyleDefinitions, getZoomLimits } from '@/lib/map-styles';
import type { Project } from '@shared/schema';
import { siteTypes, type MapStyle } from '@shared/schema';

interface ProjectsPageProps {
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

export function ProjectsPage({ projects, loading, onProjectClick, onCreateClick }: ProjectsPageProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const flyTimeoutRef = useRef<number | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current || projects.length === 0) return;

    const mapStyle: MapStyle = 'standard';
    const zoomLimits = getZoomLimits(mapStyle);

    // Calculate center point from all projects
    const avgLat = projects.reduce((sum, p) => sum + p.latitude, 0) / projects.length;
    const avgLng = projects.reduce((sum, p) => sum + p.longitude, 0) / projects.length;

    const map = new maplibregl.Map({
      container: mapContainerRef.current!,
      style: mapStyleDefinitions[mapStyle],
      center: [avgLng, avgLat],
      zoom: 10,
      minZoom: zoomLimits.minZoom,
      maxZoom: zoomLimits.maxZoom,
      pitch: 0,
      bearing: 0,
      maxPitch: 85,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

    map.on('load', () => {
      setIsMapLoaded(true);
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [projects]);

  // Update markers when projects or map loads
  useEffect(() => {
    if (!mapRef.current || !isMapLoaded) return;

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    projects.forEach((project, index) => {
      const el = document.createElement('div');
      el.className = 'w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg cursor-pointer transform -translate-x-1/2 -translate-y-full border-2 border-white transition-all duration-200';
      el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
      el.dataset.projectId = project.id;
      
      el.addEventListener('click', () => {
        onProjectClick(project);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([project.longitude, project.latitude])
        .addTo(mapRef.current!);
      
      markersRef.current.push(marker);
    });
  }, [projects, isMapLoaded, onProjectClick]);

  // Update marker appearance on hover
  useEffect(() => {
    markersRef.current.forEach(marker => {
      const el = marker.getElement();
      if (el && el.dataset.projectId) {
        if (hoveredProjectId === el.dataset.projectId) {
          el.className = 'w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-xl cursor-pointer transform -translate-x-1/2 -translate-y-full border-[3px] border-white transition-all duration-200 scale-110';
        } else {
          el.className = 'w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg cursor-pointer transform -translate-x-1/2 -translate-y-full border-2 border-white transition-all duration-200';
        }
      }
    });
  }, [hoveredProjectId]);

  // Handle hover effect - fly to location
  const handleProjectHover = useCallback((project: Project | null) => {
    if (flyTimeoutRef.current) {
      clearTimeout(flyTimeoutRef.current);
      flyTimeoutRef.current = null;
    }

    setHoveredProjectId(project?.id || null);

    if (project && mapRef.current && isMapLoaded) {
      // Small delay to avoid rapid map movements
      flyTimeoutRef.current = window.setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.flyTo({
            center: [project.longitude, project.latitude],
            zoom: 14,
            duration: 800,
          });
        }
      }, 150);
    }
  }, [isMapLoaded]);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)]">
        <div className="w-1/2 p-4 space-y-4 overflow-y-auto">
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
        <div className="w-1/2 bg-muted" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-3.5rem)] px-4 text-center">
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
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Projects List Side */}
      <div className="w-1/2 border-r border-border overflow-y-auto">
        <div className="p-4 space-y-3">
          {projects.map((project) => (
            <Card 
              key={project.id}
              className={`
                cursor-pointer transition-all duration-200 overflow-visible
                ${hoveredProjectId === project.id 
                  ? 'ring-2 ring-primary shadow-lg scale-[1.02]' 
                  : 'hover:shadow-md'
                }
              `}
              onClick={() => onProjectClick(project)}
              onMouseEnter={() => handleProjectHover(project)}
              onMouseLeave={() => handleProjectHover(null)}
              data-testid={`card-project-${project.id}`}
            >
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold leading-tight" data-testid={`text-project-name-${project.id}`}>
                    {project.name}
                  </h3>
                  <Badge variant="secondary" className="shrink-0 text-xs">
                    {siteTypeLabels[project.siteType]}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="line-clamp-1">
                    {project.address}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>Updated {formatDate(project.updatedAt)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <Button
          onClick={onCreateClick}
          className="fixed bottom-20 left-4 w-12 h-12 rounded-full shadow-lg z-10"
          size="icon"
          data-testid="button-create-project"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {/* Map Side */}
      <div className="w-1/2 relative">
        <div ref={mapContainerRef} className="w-full h-full" />
        {!isMapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <div className="animate-pulse text-muted-foreground">Loading map...</div>
          </div>
        )}
      </div>
    </div>
  );
}

