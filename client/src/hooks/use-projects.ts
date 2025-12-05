import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { projectStorage, stageStorage, bookmarkStorage } from '@/lib/storage';
import type { Project, InsertProject, Stage, InsertStage, Bookmark, InsertBookmark } from '@shared/schema';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await projectStorage.getAll();
      setProjects(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const createProject = useCallback(async (data: InsertProject & { latitude: number; longitude: number }): Promise<Project> => {
    const now = new Date().toISOString();
    const project: Project = {
      id: uuidv4(),
      name: data.name,
      siteType: data.siteType,
      address: data.address,
      latitude: data.latitude,
      longitude: data.longitude,
      createdAt: now,
      updatedAt: now,
    };
    await projectStorage.save(project);
    setProjects(prev => [project, ...prev]);
    return project;
  }, []);

  const updateProject = useCallback(async (id: string, data: Partial<InsertProject>): Promise<void> => {
    const existing = await projectStorage.get(id);
    if (!existing) return;
    
    const updated: Project = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await projectStorage.save(updated);
    setProjects(prev => prev.map(p => p.id === id ? updated : p));
  }, []);

  const deleteProject = useCallback(async (id: string): Promise<void> => {
    await stageStorage.deleteByProject(id);
    await bookmarkStorage.deleteByProject(id);
    await projectStorage.delete(id);
    setProjects(prev => prev.filter(p => p.id !== id));
  }, []);

  return {
    projects,
    loading,
    createProject,
    updateProject,
    deleteProject,
    refresh: loadProjects,
  };
}

export function useProject(projectId: string | null) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!projectId) {
      setProject(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    projectStorage.get(projectId).then(data => {
      setProject(data);
      setLoading(false);
    });
  }, [projectId]);

  return { project, loading };
}

export function useStages(projectId: string | null) {
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStages = useCallback(async () => {
    if (!projectId) {
      setStages([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await stageStorage.getByProject(projectId);
      setStages(data);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadStages();
  }, [loadStages]);

  const createStage = useCallback(async (data: InsertStage): Promise<Stage> => {
    const stage: Stage = {
      ...data,
      id: uuidv4(),
      droneImageryUrl: null,
      modelUrl: null,
      mapStyle: data.mapStyle || 'standard',
      createdAt: new Date().toISOString(),
    };
    await stageStorage.save(stage);
    setStages(prev => [...prev, stage].sort((a, b) => a.order - b.order));
    return stage;
  }, []);

  const updateStage = useCallback(async (id: string, data: Partial<Stage>): Promise<void> => {
    const existing = await stageStorage.get(id);
    if (!existing) return;
    
    const updated: Stage = {
      ...existing,
      ...data,
    };
    await stageStorage.save(updated);
    setStages(prev => prev.map(s => s.id === id ? updated : s).sort((a, b) => a.order - b.order));
  }, []);

  const deleteStage = useCallback(async (id: string): Promise<void> => {
    await stageStorage.delete(id);
    setStages(prev => prev.filter(s => s.id !== id));
  }, []);

  const reorderStages = useCallback(async (stageIds: string[]): Promise<void> => {
    const updates = stageIds.map(async (id, index) => {
      const stage = stages.find(s => s.id === id);
      if (stage && stage.order !== index) {
        const updated = { ...stage, order: index };
        await stageStorage.save(updated);
        return updated;
      }
      return stage;
    });
    
    const updatedStages = (await Promise.all(updates)).filter(Boolean) as Stage[];
    setStages(updatedStages.sort((a, b) => a.order - b.order));
  }, [stages]);

  return {
    stages,
    loading,
    createStage,
    updateStage,
    deleteStage,
    reorderStages,
    refresh: loadStages,
  };
}

export function useBookmarks(projectId: string | null) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookmarks = useCallback(async () => {
    if (!projectId) {
      setBookmarks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await bookmarkStorage.getByProject(projectId);
      setBookmarks(data);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  const createBookmark = useCallback(async (data: InsertBookmark): Promise<Bookmark> => {
    const bookmark: Bookmark = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    await bookmarkStorage.save(bookmark);
    setBookmarks(prev => [bookmark, ...prev]);
    return bookmark;
  }, []);

  const updateBookmark = useCallback(async (id: string, data: Partial<Bookmark>): Promise<void> => {
    const existing = await bookmarkStorage.get(id);
    if (!existing) return;
    
    const updated: Bookmark = {
      ...existing,
      ...data,
    };
    await bookmarkStorage.save(updated);
    setBookmarks(prev => prev.map(b => b.id === id ? updated : b));
  }, []);

  const deleteBookmark = useCallback(async (id: string): Promise<void> => {
    await bookmarkStorage.delete(id);
    setBookmarks(prev => prev.filter(b => b.id !== id));
  }, []);

  return {
    bookmarks,
    loading,
    createBookmark,
    updateBookmark,
    deleteBookmark,
    refresh: loadBookmarks,
  };
}
