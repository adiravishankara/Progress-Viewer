import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const IMAGERY_DIR = path.join(UPLOADS_DIR, "imagery");
const MODELS_DIR = path.join(UPLOADS_DIR, "models");

function ensureDirectories() {
  for (const dir of [UPLOADS_DIR, IMAGERY_DIR, MODELS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

ensureDirectories();

export interface IStorage {
  saveFile(type: 'imagery' | 'model', filename: string, buffer: Buffer): Promise<string>;
  getFilePath(type: 'imagery' | 'model', filename: string): string | null;
  deleteFile(type: 'imagery' | 'model', filename: string): Promise<boolean>;
}

export class FileStorage implements IStorage {
  async saveFile(type: 'imagery' | 'model', originalFilename: string, buffer: Buffer): Promise<string> {
    const dir = type === 'imagery' ? IMAGERY_DIR : MODELS_DIR;
    const ext = path.extname(originalFilename);
    const filename = `${randomUUID()}${ext}`;
    const filepath = path.join(dir, filename);
    
    await fs.promises.writeFile(filepath, buffer);
    
    return `/api/uploads/${type}/${filename}`;
  }

  getFilePath(type: 'imagery' | 'model', filename: string): string | null {
    const dir = type === 'imagery' ? IMAGERY_DIR : MODELS_DIR;
    const filepath = path.join(dir, filename);
    
    if (fs.existsSync(filepath)) {
      return filepath;
    }
    
    return null;
  }

  async deleteFile(type: 'imagery' | 'model', filename: string): Promise<boolean> {
    const filepath = this.getFilePath(type, filename);
    
    if (filepath) {
      try {
        await fs.promises.unlink(filepath);
        return true;
      } catch {
        return false;
      }
    }
    
    return false;
  }
}

export const storage = new FileStorage();
