import { useState, useCallback } from 'react';
import { Upload, X, Image, Box, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

type UploadType = 'imagery' | 'model';

interface UploadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  type: UploadType;
  stageName: string;
  onUpload: (file: File) => Promise<void>;
  currentUrl: string | null;
}

const typeConfig = {
  imagery: {
    title: 'Upload Drone Imagery',
    description: 'Upload a GeoTIFF or image file to display as a map layer',
    accept: '.tif,.tiff,.png,.jpg,.jpeg',
    icon: Image,
  },
  model: {
    title: 'Upload 3D Model',
    description: 'Upload a GLB or GLTF file to display as a 3D overlay',
    accept: '.glb,.gltf',
    icon: Box,
  },
};

export function UploadDialog({
  isOpen,
  onClose,
  type,
  stageName,
  onUpload,
  currentUrl,
}: UploadDialogProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);

  const config = typeConfig[type];
  const Icon = config.icon;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setSelectedFile(files[0]);
      setUploadComplete(false);
    }
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
      setUploadComplete(false);
    }
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setIsUploading(true);
    try {
      await onUpload(selectedFile);
      setUploadComplete(true);
      setTimeout(() => {
        onClose();
        setSelectedFile(null);
        setUploadComplete(false);
      }, 1000);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    onClose();
    setSelectedFile(null);
    setUploadComplete(false);
    setIsDragOver(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" data-testid="text-upload-title">
            <Icon className="w-5 h-5" />
            {config.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Stage: <span className="font-medium text-foreground">{stageName}</span>
          </p>

          {currentUrl && (
            <div className="p-3 bg-muted/50 rounded-lg border border-border">
              <p className="text-xs text-muted-foreground mb-1">Current file:</p>
              <p className="text-sm font-mono truncate">{currentUrl.split('/').pop()}</p>
            </div>
          )}

          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-8 transition-colors text-center",
              isDragOver && "border-primary bg-primary/5",
              !isDragOver && "border-muted-foreground/25"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            data-testid="upload-drop-zone"
          >
            {uploadComplete ? (
              <div className="flex flex-col items-center gap-2 text-primary">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <p className="font-medium">Upload Complete</p>
              </div>
            ) : selectedFile ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <Icon className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="font-medium truncate max-w-full" data-testid="text-selected-file">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedFile(null)}
                  data-testid="button-clear-file"
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <Upload className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Drag and drop or click to browse
                </p>
                <p className="text-xs text-muted-foreground">
                  {config.description}
                </p>
              </div>
            )}

            <Input
              type="file"
              accept={config.accept}
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
              data-testid="input-file-upload"
            />
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              disabled={isUploading}
              data-testid="button-cancel-upload"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleUpload}
              disabled={!selectedFile || isUploading || uploadComplete}
              data-testid="button-confirm-upload"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                'Upload'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
