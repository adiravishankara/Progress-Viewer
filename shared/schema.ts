import { z } from "zod";

export const siteTypes = [
  "interior",
  "house", 
  "commercial",
  "industrial",
  "outdoor",
  "construction",
  "sewer"
] as const;

export type SiteType = typeof siteTypes[number];

export const projectSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Project name is required"),
  siteType: z.enum(siteTypes),
  address: z.string().min(1, "Address is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const insertProjectSchema = projectSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  latitude: true,
  longitude: true,
}).extend({
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export type Project = z.infer<typeof projectSchema>;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export const mapStyles = [
  'standard',
  'satellite',
  'terrain',
  'outdoors',
] as const;

export type MapStyle = typeof mapStyles[number];

export const stageSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string().min(1, "Stage name is required"),
  order: z.number().int().min(0),
  droneImageryUrl: z.string().nullable(),
  modelUrl: z.string().nullable(),
  mapStyle: z.enum(mapStyles).default('standard'),
  createdAt: z.string().datetime(),
});

export const insertStageSchema = stageSchema.omit({ 
  id: true, 
  createdAt: true,
  droneImageryUrl: true,
  modelUrl: true,
  mapStyle: true,
}).extend({
  mapStyle: z.enum(mapStyles).optional(),
});

export type Stage = z.infer<typeof stageSchema>;
export type InsertStage = z.infer<typeof insertStageSchema>;

export const bookmarkSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  stageId: z.string().uuid(),
  title: z.string().min(1, "Title is required"),
  notes: z.string().nullable(),
  mediaUrl: z.string().nullable(),
  latitude: z.number(),
  longitude: z.number(),
  createdAt: z.string().datetime(),
});

export const insertBookmarkSchema = bookmarkSchema.omit({ 
  id: true, 
  createdAt: true 
});

export type Bookmark = z.infer<typeof bookmarkSchema>;
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;

export const cameraStateSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  zoom: z.number(),
  pitch: z.number(),
  bearing: z.number(),
});

export type CameraState = z.infer<typeof cameraStateSchema>;
