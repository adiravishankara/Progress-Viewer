import { useState, useEffect, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, MapPin, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { geocodeAddress, searchAddresses, type GeocodeResult } from '@/lib/geocode';
import { useToast } from '@/hooks/use-toast';
import { siteTypes, type InsertProject } from '@shared/schema';

interface ProjectFormProps {
  onSubmit: (data: InsertProject & { initialStageName?: string; geocodedLat?: number; geocodedLng?: number }) => void;
  onClose: () => void;
  defaultValues?: Partial<InsertProject>;
  isEdit?: boolean;
}

const siteTypeLabels: Record<typeof siteTypes[number], string> = {
  interior: 'Interior',
  house: 'House',
  commercial: 'Commercial',
  industrial: 'Industrial',
  outdoor: 'Outdoor',
  construction: 'Construction',
  sewer: 'Sewer',
};

const formSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  siteType: z.enum(siteTypes),
  address: z.string().min(1, "Address is required"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  initialStageName: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function ProjectForm({ onSubmit, onClose, defaultValues, isEdit }: ProjectFormProps) {
  const { toast } = useToast();
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [addressSuggestions, setAddressSuggestions] = useState<GeocodeResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<GeocodeResult | null>(null);
  const addressInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: defaultValues?.name || '',
      siteType: defaultValues?.siteType || 'construction',
      address: defaultValues?.address || '',
      latitude: defaultValues?.latitude,
      longitude: defaultValues?.longitude,
      initialStageName: '',
    },
  });

  const addressValue = form.watch('address');

  // Debounced address search
  useEffect(() => {
    if (!addressValue || addressValue.trim().length < 3) {
      setAddressSuggestions([]);
      setShowSuggestions(false);
      setSelectedAddress(null);
      return;
    }

    // Skip if address matches selected address
    if (selectedAddress && addressValue === selectedAddress.displayName) {
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchAddresses(addressValue);
        setAddressSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch (error) {
        console.error('Address search error:', error);
        setAddressSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setIsSearching(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [addressValue, selectedAddress]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        addressInputRef.current &&
        !addressInputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectAddress = useCallback((result: GeocodeResult) => {
    setSelectedAddress(result);
    form.setValue('address', result.displayName);
    form.setValue('latitude', result.latitude);
    form.setValue('longitude', result.longitude);
    setShowSuggestions(false);
    setAddressSuggestions([]);
  }, [form]);

  const handleSubmit = async (data: FormData) => {
    let lat = data.latitude;
    let lng = data.longitude;

    // If we have a selected address, use its coordinates
    if (selectedAddress) {
      lat = selectedAddress.latitude;
      lng = selectedAddress.longitude;
    }

    // If still no coordinates, try geocoding
    if (!lat || !lng) {
      setIsGeocoding(true);
      try {
        const result = await geocodeAddress(data.address);
        if (result) {
          lat = result.latitude;
          lng = result.longitude;
        } else {
          toast({
            title: 'Location Not Found',
            description: 'Could not find coordinates for this address. Please enter them manually or select from suggestions.',
            variant: 'destructive',
          });
          setShowAdvanced(true);
          setIsGeocoding(false);
          return;
        }
      } catch (error) {
        toast({
          title: 'Geocoding Error',
          description: 'Failed to look up address. Please enter coordinates manually or select from suggestions.',
          variant: 'destructive',
        });
        setShowAdvanced(true);
        setIsGeocoding(false);
        return;
      }
      setIsGeocoding(false);
    }

    onSubmit({
      ...data,
      geocodedLat: lat,
      geocodedLng: lng,
    });
  };

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-auto">
      <div className="sticky top-0 bg-background border-b border-border z-10">
        <div className="flex items-center justify-between p-4">
          <h2 className="text-xl font-bold" data-testid="text-form-title">
            {isEdit ? 'Edit Project' : 'Create Project'}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-form"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <Form {...form}>
        <form 
          onSubmit={form.handleSubmit(handleSubmit)} 
          className="p-4 space-y-6 pb-24"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Name</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter project name" 
                    {...field}
                    data-testid="input-project-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="siteType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Site Type</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-site-type">
                      <SelectValue placeholder="Select site type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {siteTypes.map((type) => (
                      <SelectItem 
                        key={type} 
                        value={type}
                        data-testid={`option-${type}`}
                      >
                        {siteTypeLabels[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Site Address</FormLabel>
                <FormControl>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
                    <Input 
                      ref={addressInputRef}
                      placeholder="Start typing an address..."
                      className="pl-10 pr-10"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setSelectedAddress(null);
                        form.setValue('latitude', undefined);
                        form.setValue('longitude', undefined);
                      }}
                      onFocus={() => {
                        if (addressSuggestions.length > 0) {
                          setShowSuggestions(true);
                        }
                      }}
                      data-testid="input-address"
                    />
                    {isSearching && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
                    )}
                    {showSuggestions && addressSuggestions.length > 0 && (
                      <div
                        ref={suggestionsRef}
                        className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-auto"
                      >
                        {addressSuggestions.map((result, index) => (
                          <button
                            key={index}
                            type="button"
                            className="w-full text-left px-4 py-2 hover:bg-accent hover:text-accent-foreground transition-colors first:rounded-t-md last:rounded-b-md"
                            onClick={() => handleSelectAddress(result)}
                          >
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                              <span className="text-sm">{result.displayName}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </FormControl>
                <FormDescription>
                  {selectedAddress 
                    ? 'Address selected - coordinates automatically set'
                    : 'Start typing to search for addresses'
                  }
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
            <CollapsibleTrigger asChild>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full justify-between"
                data-testid="button-toggle-advanced"
              >
                <span className="text-sm text-muted-foreground">Advanced: Manual Coordinates</span>
                {showAdvanced ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-4">
              <p className="text-xs text-muted-foreground">
                Override the auto-detected location with exact coordinates
              </p>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="latitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground">Latitude</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          step="any"
                          placeholder="-90 to 90"
                          className="font-mono text-sm"
                          {...field}
                          value={field.value ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            field.onChange(val ? parseFloat(val) : undefined);
                          }}
                          data-testid="input-latitude"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="longitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground">Longitude</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          step="any"
                          placeholder="-180 to 180"
                          className="font-mono text-sm"
                          {...field}
                          value={field.value ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            field.onChange(val ? parseFloat(val) : undefined);
                          }}
                          data-testid="input-longitude"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          {!isEdit && (
            <FormField
              control={form.control}
              name="initialStageName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Stage Name (Optional)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Site Preparation, Foundation"
                      {...field}
                      data-testid="input-initial-stage"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border">
            <Button 
              type="submit" 
              className="w-full h-12"
              disabled={isGeocoding}
              data-testid="button-submit-project"
            >
              {isGeocoding ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Finding Location...
                </>
              ) : (
                isEdit ? 'Save Changes' : 'Create Project'
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
