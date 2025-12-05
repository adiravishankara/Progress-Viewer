import localforage from 'localforage';
import type { Project, Stage, Bookmark, CameraState } from '@shared/schema';

const projectStore = localforage.createInstance({
  name: 'construction-viewer',
  storeName: 'projects'
});

const stageStore = localforage.createInstance({
  name: 'construction-viewer',
  storeName: 'stages'
});

const bookmarkStore = localforage.createInstance({
  name: 'construction-viewer',
  storeName: 'bookmarks'
});

const cameraStore = localforage.createInstance({
  name: 'construction-viewer',
  storeName: 'camera'
});

export const projectStorage = {
  async getAll(): Promise<Project[]> {
    const projects: Project[] = [];
    await projectStore.iterate<Project, void>((value) => {
      projects.push(value);
    });
    return projects.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  },

  async get(id: string): Promise<Project | null> {
    return await projectStore.getItem(id);
  },

  async save(project: Project): Promise<void> {
    await projectStore.setItem(project.id, project);
  },

  async delete(id: string): Promise<void> {
    await projectStore.removeItem(id);
  }
};

export const stageStorage = {
  async getByProject(projectId: string): Promise<Stage[]> {
    const stages: Stage[] = [];
    await stageStore.iterate<Stage, void>((value) => {
      if (value.projectId === projectId) {
        stages.push(value);
      }
    });
    return stages.sort((a, b) => a.order - b.order);
  },

  async get(id: string): Promise<Stage | null> {
    return await stageStore.getItem(id);
  },

  async save(stage: Stage): Promise<void> {
    await stageStore.setItem(stage.id, stage);
  },

  async delete(id: string): Promise<void> {
    await stageStore.removeItem(id);
  },

  async deleteByProject(projectId: string): Promise<void> {
    const stages = await this.getByProject(projectId);
    for (const stage of stages) {
      await stageStore.removeItem(stage.id);
    }
  }
};

export const bookmarkStorage = {
  async getByProject(projectId: string): Promise<Bookmark[]> {
    const bookmarks: Bookmark[] = [];
    await bookmarkStore.iterate<Bookmark, void>((value) => {
      if (value.projectId === projectId) {
        bookmarks.push(value);
      }
    });
    return bookmarks.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async get(id: string): Promise<Bookmark | null> {
    return await bookmarkStore.getItem(id);
  },

  async save(bookmark: Bookmark): Promise<void> {
    await bookmarkStore.setItem(bookmark.id, bookmark);
  },

  async delete(id: string): Promise<void> {
    await bookmarkStore.removeItem(id);
  },

  async deleteByProject(projectId: string): Promise<void> {
    const bookmarks = await this.getByProject(projectId);
    for (const bookmark of bookmarks) {
      await bookmarkStore.removeItem(bookmark.id);
    }
  }
};

export const cameraStorage = {
  async get(projectId: string): Promise<CameraState | null> {
    return await cameraStore.getItem(projectId);
  },

  async save(projectId: string, state: CameraState): Promise<void> {
    await cameraStore.setItem(projectId, state);
  }
};
