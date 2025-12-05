import { useState } from 'react';
import { Plus, GripVertical, Edit2, Trash2, Image, Box, Check, X, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { mapStyles, type Stage, type MapStyle } from '@shared/schema';

interface StageListProps {
  stages: Stage[];
  loading: boolean;
  onCreateStage: (name: string) => void;
  onUpdateStage: (id: string, data: Partial<Stage>) => void;
  onDeleteStage: (id: string) => void;
  onUploadDroneImagery: (stageId: string) => void;
  onUploadModel: (stageId: string) => void;
}

export function StageList({
  stages,
  loading,
  onCreateStage,
  onUpdateStage,
  onDeleteStage,
  onUploadDroneImagery,
  onUploadModel,
}: StageListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [newStageName, setNewStageName] = useState('');
  const [isAddingStage, setIsAddingStage] = useState(false);
  const [deleteStageId, setDeleteStageId] = useState<string | null>(null);

  const handleStartEdit = (stage: Stage) => {
    setEditingId(stage.id);
    setEditName(stage.name);
  };

  const handleSaveEdit = () => {
    if (editingId && editName.trim()) {
      onUpdateStage(editingId, { name: editName.trim() });
      setEditingId(null);
      setEditName('');
    }
  };

  const handleMapStyleChange = (stageId: string, mapStyle: MapStyle) => {
    onUpdateStage(stageId, { mapStyle });
  };

  const mapStyleLabels: Record<MapStyle, string> = {
    standard: 'Standard',
    satellite: 'Satellite',
    terrain: 'Terrain',
    outdoors: 'Outdoors',
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const handleAddStage = () => {
    if (newStageName.trim()) {
      onCreateStage(newStageName.trim());
      setNewStageName('');
      setIsAddingStage(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 space-y-4 pt-16 pb-20">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-6 w-2/3" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-24" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pt-16 pb-24">
      {stages.length === 0 && !isAddingStage && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Box className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2" data-testid="text-no-stages">No Stages Yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Add your first stage to start tracking progress
          </p>
        </div>
      )}

      {stages.map((stage, index) => (
        <Card 
          key={stage.id} 
          className="overflow-visible"
          data-testid={`card-stage-${stage.id}`}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <GripVertical className="w-5 h-5 text-muted-foreground shrink-0 cursor-grab" />
              
              <div className="flex-1 min-w-0">
                {editingId === stage.id ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit();
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                      className="h-9"
                      autoFocus
                      data-testid="input-edit-stage-name"
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={handleSaveEdit}
                      data-testid="button-save-edit"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={handleCancelEdit}
                      data-testid="button-cancel-edit"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="shrink-0">
                      {index + 1}
                    </Badge>
                    <span 
                      className="font-medium truncate"
                      data-testid={`text-stage-name-${stage.id}`}
                    >
                      {stage.name}
                    </span>
                  </div>
                )}
              </div>

              {editingId !== stage.id && (
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleStartEdit(stage)}
                    data-testid={`button-edit-stage-${stage.id}`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setDeleteStageId(stage.id)}
                    data-testid={`button-delete-stage-${stage.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>

            {editingId !== stage.id && (
              <div className="flex flex-wrap gap-2 mt-3 pl-8">
                <Select
                  value={stage.mapStyle || 'standard'}
                  onValueChange={(value) => handleMapStyleChange(stage.id, value as MapStyle)}
                >
                  <SelectTrigger className="w-[140px]" data-testid={`select-map-style-${stage.id}`}>
                    <Map className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {mapStyles.map((style) => (
                      <SelectItem key={style} value={style}>
                        {mapStyleLabels[style]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant={stage.droneImageryUrl ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => onUploadDroneImagery(stage.id)}
                  data-testid={`button-upload-imagery-${stage.id}`}
                >
                  <Image className="w-4 h-4 mr-2" />
                  {stage.droneImageryUrl ? 'Map Added' : 'Add Map'}
                </Button>
                <Button
                  variant={stage.modelUrl ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => onUploadModel(stage.id)}
                  data-testid={`button-upload-model-${stage.id}`}
                >
                  <Box className="w-4 h-4 mr-2" />
                  {stage.modelUrl ? '3D Model Added' : 'Add 3D Model'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {isAddingStage ? (
        <Card className="overflow-visible">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Input
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                placeholder="Enter stage name"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddStage();
                  if (e.key === 'Escape') {
                    setIsAddingStage(false);
                    setNewStageName('');
                  }
                }}
                autoFocus
                data-testid="input-new-stage-name"
              />
              <Button
                size="icon"
                onClick={handleAddStage}
                disabled={!newStageName.trim()}
                data-testid="button-confirm-add-stage"
              >
                <Check className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  setIsAddingStage(false);
                  setNewStageName('');
                }}
                data-testid="button-cancel-add-stage"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button
          variant="outline"
          className="w-full h-12"
          onClick={() => setIsAddingStage(true)}
          data-testid="button-add-stage"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Stage
        </Button>
      )}

      <AlertDialog open={!!deleteStageId} onOpenChange={() => setDeleteStageId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Stage?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this stage and all associated data. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteStageId) {
                  onDeleteStage(deleteStageId);
                  setDeleteStageId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
