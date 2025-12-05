import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import * as path from "path";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const imageryExts = ['.tif', '.tiff', '.png', '.jpg', '.jpeg', '.geotiff'];
    const modelExts = ['.glb', '.gltf'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if ([...imageryExts, ...modelExts].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${ext}`));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post('/api/upload/imagery', upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const url = await storage.saveFile('imagery', req.file.originalname, req.file.buffer);
      res.json({ url });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Failed to upload file' });
    }
  });

  app.post('/api/upload/model', upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const url = await storage.saveFile('model', req.file.originalname, req.file.buffer);
      res.json({ url });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Failed to upload file' });
    }
  });

  app.get('/api/uploads/:type/:filename', (req: Request, res: Response) => {
    const { type, filename } = req.params;
    
    if (type !== 'imagery' && type !== 'model') {
      res.status(400).json({ error: 'Invalid upload type' });
      return;
    }

    const filepath = storage.getFilePath(type, filename);
    
    if (!filepath) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    res.sendFile(filepath);
  });

  app.delete('/api/uploads/:type/:filename', async (req: Request, res: Response) => {
    const { type, filename } = req.params;
    
    if (type !== 'imagery' && type !== 'model') {
      res.status(400).json({ error: 'Invalid upload type' });
      return;
    }

    const success = await storage.deleteFile(type, filename);
    
    if (success) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  return httpServer;
}
