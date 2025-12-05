import { MapPin, ExternalLink, Trash2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import type { Bookmark, Stage } from '@shared/schema';

interface BookmarkListProps {
  bookmarks: Bookmark[];
  stages: Stage[];
  loading: boolean;
  onBookmarkClick: (bookmark: Bookmark) => void;
  onDeleteBookmark: (id: string) => void;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function BookmarkList({
  bookmarks,
  stages,
  loading,
  onBookmarkClick,
  onDeleteBookmark,
}: BookmarkListProps) {
  const getStageNameById = (stageId: string): string => {
    const stage = stages.find(s => s.id === stageId);
    return stage?.name || 'Unknown Stage';
  };

  if (loading) {
    return (
      <div className="p-4 space-y-4 pt-16 pb-20">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 pt-20 text-center px-4">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <MapPin className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2" data-testid="text-no-bookmarks">No Pins Yet</h3>
        <p className="text-sm text-muted-foreground">
          Drop pins on the map to mark important observations and track issues
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pt-16 pb-20">
      {bookmarks.map((bookmark) => (
        <Card 
          key={bookmark.id}
          className="overflow-visible cursor-pointer hover-elevate active-elevate-2"
          onClick={() => onBookmarkClick(bookmark)}
          data-testid={`card-bookmark-${bookmark.id}`}
        >
          <CardContent className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 
                  className="font-semibold truncate"
                  data-testid={`text-bookmark-title-${bookmark.id}`}
                >
                  {bookmark.title}
                </h3>
                <Badge variant="secondary" className="mt-1">
                  {getStageNameById(bookmark.stageId)}
                </Badge>
              </div>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => e.stopPropagation()}
                    data-testid={`button-delete-bookmark-${bookmark.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Pin?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete this pin. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteBookmark(bookmark.id);
                      }}
                      className="bg-destructive text-destructive-foreground"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            {bookmark.notes && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {bookmark.notes}
              </p>
            )}

            {bookmark.mediaUrl && (
              <a
                href={bookmark.mediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-sm text-primary"
                data-testid={`link-media-${bookmark.id}`}
              >
                <ExternalLink className="w-3 h-3" />
                View Media
              </a>
            )}

            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <span className="font-mono">
                  {bookmark.latitude.toFixed(4)}, {bookmark.longitude.toFixed(4)}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{formatDate(bookmark.createdAt)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
