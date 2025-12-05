import { useState, useCallback } from 'react';
import { TopBar } from '@/components/top-bar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { ProjectsPage } from '@/components/projects-page';
import { ProjectForm } from '@/components/project-form';
import { StageList } from '@/components/stage-list';
import { BookmarkList } from '@/components/bookmark-list';
import { BookmarkForm } from '@/components/bookmark-form';
import { MapViewer } from '@/components/map-viewer';
import { ModelViewer } from '@/components/model-viewer';
import { TimelineSlider } from '@/components/timeline-slider';
import { UploadDialog } from '@/components/upload-dialog';
import { useProjects, useProject, useStages, useBookmarks } from '@/hooks/use-projects';
import { useToast } from '@/hooks/use-toast';
import type { Project, InsertProject, Bookmark, Stage } from '@shared/schema';

type NavItem = 'projects' | 'viewer' | 'stages' | 'pins';

export default function Home() {
  const { toast } = useToast();
  const { projects, loading: projectsLoading, createProject, deleteProject } = useProjects();
  
  const [activeNav, setActiveNav] = useState<NavItem>('projects');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [isDropPinMode, setIsDropPinMode] = useState(false);
  const [pinLocation, setPinLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [uploadStageId, setUploadStageId] = useState<string | null>(null);
  const [uploadType, setUploadType] = useState<'imagery' | 'model'>('imagery');
  
  const { project, loading: projectLoading } = useProject(selectedProjectId);
  const { 
    stages, 
    loading: stagesLoading, 
    createStage, 
    updateStage, 
    deleteStage 
  } = useStages(selectedProjectId);
  const { 
    bookmarks, 
    loading: bookmarksLoading, 
    createBookmark, 
    deleteBookmark 
  } = useBookmarks(selectedProjectId);

  const currentStage = stages[currentStageIndex] || null;
  const uploadStage = stages.find(s => s.id === uploadStageId) || null;

  const handleProjectClick = useCallback((project: Project) => {
    setSelectedProjectId(project.id);
    setActiveNav('viewer');
    setCurrentStageIndex(0);
  }, []);

  const handleCreateProject = useCallback(async (data: InsertProject & { initialStageName?: string; geocodedLat?: number; geocodedLng?: number }) => {
    try {
      const { initialStageName, geocodedLat, geocodedLng, ...projectData } = data;
      
      const latitude = geocodedLat ?? projectData.latitude;
      const longitude = geocodedLng ?? projectData.longitude;
      
      if (latitude === undefined || longitude === undefined) {
        toast({
          title: 'Location Required',
          description: 'Please enter a valid address to locate your project on the map.',
          variant: 'destructive',
        });
        return;
      }
      
      const newProject = await createProject({
        ...projectData,
        latitude,
        longitude,
      });
      
      if (initialStageName) {
        await createStage({
          projectId: newProject.id,
          name: initialStageName,
          order: 0,
        });
      }
      
      setShowProjectForm(false);
      setSelectedProjectId(newProject.id);
      setActiveNav('viewer');
      
      toast({
        title: 'Project Created',
        description: `${newProject.name} has been created successfully.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create project.',
        variant: 'destructive',
      });
    }
  }, [createProject, createStage, toast]);

  const handleDeleteProject = useCallback(async () => {
    if (!selectedProjectId) return;
    
    try {
      await deleteProject(selectedProjectId);
      setSelectedProjectId(null);
      setActiveNav('projects');
      
      toast({
        title: 'Project Deleted',
        description: 'The project has been deleted.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete project.',
        variant: 'destructive',
      });
    }
  }, [selectedProjectId, deleteProject, toast]);

  const handleNavClick = useCallback((item: NavItem) => {
    if (item === 'projects') {
      setSelectedProjectId(null);
    }
    setActiveNav(item);
    setIsDropPinMode(false);
  }, []);

  const handleBack = useCallback(() => {
    setSelectedProjectId(null);
    setActiveNav('projects');
  }, []);

  const handleStageChange = useCallback((index: number) => {
    setCurrentStageIndex(index);
  }, []);

  const handleCreateStage = useCallback(async (name: string) => {
    if (!selectedProjectId) return;
    
    try {
      await createStage({
        projectId: selectedProjectId,
        name,
        order: stages.length,
      });
      
      toast({
        title: 'Stage Created',
        description: `${name} has been added.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create stage.',
        variant: 'destructive',
      });
    }
  }, [selectedProjectId, stages.length, createStage, toast]);

  const handleUpdateStage = useCallback(async (id: string, data: Partial<Stage>) => {
    try {
      await updateStage(id, data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update stage.',
        variant: 'destructive',
      });
    }
  }, [updateStage, toast]);

  const handleDeleteStage = useCallback(async (id: string) => {
    try {
      await deleteStage(id);
      
      if (currentStageIndex >= stages.length - 1) {
        setCurrentStageIndex(Math.max(0, stages.length - 2));
      }
      
      toast({
        title: 'Stage Deleted',
        description: 'The stage has been deleted.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete stage.',
        variant: 'destructive',
      });
    }
  }, [deleteStage, currentStageIndex, stages.length, toast]);

  const handleUploadDroneImagery = useCallback((stageId: string) => {
    setUploadStageId(stageId);
    setUploadType('imagery');
  }, []);

  const handleUploadModel = useCallback((stageId: string) => {
    setUploadStageId(stageId);
    setUploadType('model');
  }, []);

  const handleUpload = useCallback(async (file: File) => {
    if (!uploadStageId) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    const endpoint = uploadType === 'imagery' ? '/api/upload/imagery' : '/api/upload/model';
    
    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Upload failed');
    }
    
    const { url } = await response.json();
    
    if (uploadType === 'imagery') {
      await updateStage(uploadStageId, { droneImageryUrl: url });
    } else {
      await updateStage(uploadStageId, { modelUrl: url });
    }
    
    toast({
      title: 'Upload Complete',
      description: `${uploadType === 'imagery' ? 'Drone imagery' : '3D model'} has been added.`,
    });
  }, [uploadStageId, uploadType, updateStage, toast]);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    if (isDropPinMode) {
      setPinLocation({ latitude: lat, longitude: lng });
      setIsDropPinMode(false);
    }
  }, [isDropPinMode]);

  const handleMapRightClick = useCallback((lat: number, lng: number) => {
    if (currentStage) {
      setPinLocation({ latitude: lat, longitude: lng });
    }
  }, [currentStage]);

  const handleCreateBookmark = useCallback(async (data: Omit<Bookmark, 'id' | 'projectId' | 'stageId' | 'createdAt'>) => {
    if (!selectedProjectId || !currentStage) return;
    
    try {
      await createBookmark({
        ...data,
        projectId: selectedProjectId,
        stageId: currentStage.id,
      });
      
      setPinLocation(null);
      
      toast({
        title: 'Pin Created',
        description: 'Your observation has been saved.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create pin.',
        variant: 'destructive',
      });
    }
  }, [selectedProjectId, currentStage, createBookmark, toast]);

  const handleBookmarkClick = useCallback((bookmark: Bookmark) => {
    const stageIndex = stages.findIndex(s => s.id === bookmark.stageId);
    if (stageIndex >= 0) {
      setCurrentStageIndex(stageIndex);
    }
    setActiveNav('viewer');
  }, [stages]);

  const handleDeleteBookmark = useCallback(async (id: string) => {
    try {
      await deleteBookmark(id);
      
      toast({
        title: 'Pin Deleted',
        description: 'The pin has been removed.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete pin.',
        variant: 'destructive',
      });
    }
  }, [deleteBookmark, toast]);

  const renderContent = () => {
    if (!selectedProjectId) {
      return (
        <>
          <TopBar title="Projects" />
          <div className="pt-14">
            <ProjectsPage
              projects={projects}
              loading={projectsLoading}
              onProjectClick={handleProjectClick}
              onCreateClick={() => setShowProjectForm(true)}
            />
          </div>
        </>
      );
    }

    if (projectLoading || !project) {
      return (
        <>
          <TopBar title="Loading..." onBack={handleBack} />
          <div className="pt-14 flex items-center justify-center h-[50vh]">
            <div className="animate-pulse text-muted-foreground">Loading project...</div>
          </div>
        </>
      );
    }

    switch (activeNav) {
      case 'viewer':
        return (
          <>
            <TopBar
              title={project.name}
              onBack={handleBack}
              menuItems={[
                { label: 'Delete Project', onClick: handleDeleteProject, destructive: true },
              ]}
            />
            <MapViewer
              project={project}
              stages={stages}
              currentStageIndex={currentStageIndex}
              bookmarks={bookmarks}
              isDropPinMode={isDropPinMode}
              onToggleDropPin={() => setIsDropPinMode(!isDropPinMode)}
              onMapClick={handleMapClick}
              onRightClick={handleMapRightClick}
              onBookmarkClick={handleBookmarkClick}
            />
            <ModelViewer
              stage={currentStage}
              isVisible={activeNav === 'viewer'}
            />
            {stages.length > 0 && (
              <TimelineSlider
                stages={stages}
                currentStageIndex={currentStageIndex}
                onStageChange={handleStageChange}
              />
            )}
          </>
        );

      case 'stages':
        return (
          <>
            <TopBar title="Stages" onBack={handleBack} />
            <StageList
              stages={stages}
              loading={stagesLoading}
              onCreateStage={handleCreateStage}
              onUpdateStage={handleUpdateStage}
              onDeleteStage={handleDeleteStage}
              onUploadDroneImagery={handleUploadDroneImagery}
              onUploadModel={handleUploadModel}
            />
          </>
        );

      case 'pins':
        return (
          <>
            <TopBar title="Pins" onBack={handleBack} />
            <BookmarkList
              bookmarks={bookmarks}
              stages={stages}
              loading={bookmarksLoading}
              onBookmarkClick={handleBookmarkClick}
              onDeleteBookmark={handleDeleteBookmark}
            />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background" data-testid="home-page">
      {renderContent()}

      <BottomNavigation
        activeItem={activeNav}
        onItemClick={handleNavClick}
        disabled={!selectedProjectId}
      />

      {showProjectForm && (
        <ProjectForm
          onSubmit={handleCreateProject}
          onClose={() => setShowProjectForm(false)}
        />
      )}

      {pinLocation && currentStage && (
        <BookmarkForm
          isOpen={true}
          onClose={() => setPinLocation(null)}
          onSubmit={handleCreateBookmark}
          location={pinLocation}
          currentStage={currentStage}
        />
      )}

      {uploadStageId && uploadStage && (
        <UploadDialog
          isOpen={true}
          onClose={() => setUploadStageId(null)}
          type={uploadType}
          stageName={uploadStage.name}
          onUpload={handleUpload}
          currentUrl={uploadType === 'imagery' ? uploadStage.droneImageryUrl : uploadStage.modelUrl}
        />
      )}
    </div>
  );
}
