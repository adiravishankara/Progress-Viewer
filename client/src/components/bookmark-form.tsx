import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, MapPin } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { InsertBookmark, Stage } from '@shared/schema';

interface BookmarkFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<InsertBookmark, 'projectId' | 'stageId'>) => void;
  location: { latitude: number; longitude: number };
  currentStage: Stage | null;
}

const formSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  notes: z.string().nullable(),
  mediaUrl: z.string().url('Must be a valid URL').nullable().or(z.literal('')),
});

type FormData = z.infer<typeof formSchema>;

export function BookmarkForm({ 
  isOpen, 
  onClose, 
  onSubmit, 
  location, 
  currentStage 
}: BookmarkFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      notes: '',
      mediaUrl: '',
    },
  });

  const handleSubmit = (data: FormData) => {
    onSubmit({
      title: data.title,
      notes: data.notes || null,
      mediaUrl: data.mediaUrl || null,
      latitude: location.latitude,
      longitude: location.longitude,
    });
    form.reset();
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl">
        <SheetHeader className="pb-4 border-b border-border">
          <div className="flex items-center justify-between">
            <SheetTitle data-testid="text-bookmark-form-title">Drop Pin</SheetTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-bookmark-form"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </SheetHeader>

        <div className="py-4 space-y-4">
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
            <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
            <span className="font-mono text-sm" data-testid="text-pin-location">
              {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
            </span>
          </div>

          {currentStage && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Stage:</span>
              <Badge variant="secondary" data-testid="badge-current-stage">
                {currentStage.name}
              </Badge>
            </div>
          )}
        </div>

        <Form {...form}>
          <form 
            onSubmit={form.handleSubmit(handleSubmit)} 
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter pin title"
                      {...field}
                      data-testid="input-bookmark-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any observations or notes..."
                      className="resize-none min-h-24"
                      {...field}
                      value={field.value || ''}
                      data-testid="textarea-bookmark-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mediaUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Media URL (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="url"
                      placeholder="https://..."
                      {...field}
                      value={field.value || ''}
                      data-testid="input-bookmark-media-url"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-12"
                onClick={onClose}
                data-testid="button-cancel-bookmark"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 h-12"
                data-testid="button-save-bookmark"
              >
                Save Pin
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
