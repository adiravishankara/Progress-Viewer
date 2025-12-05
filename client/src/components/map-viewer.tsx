import { useEffect, useRef, useCallback, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapPin, Plus, Minus, Compass, Crosshair } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cameraStorage } from '@/lib/storage';
import { getPinColor, createPinSVG } from '@/lib/pin-colors';
import { mapStyleDefinitions, getZoomLimits } from '@/lib/map-styles';
import type { Project, Stage, Bookmark, CameraState, MapStyle } from '@shared/schema';

interface MapViewerProps {
  project: Project;
  stages: Stage[];
  currentStageIndex: number;
  bookmarks: Bookmark[];
  isDropPinMode: boolean;
  onToggleDropPin: () => void;
  onMapClick: (lat: number, lng: number) => void;
  onBookmarkClick: (bookmark: Bookmark) => void;
  onRightClick?: (lat: number, lng: number) => void;
}

export function MapViewer({
  project,
  stages,
  currentStageIndex,
  bookmarks,
  isDropPinMode,
  onToggleDropPin,
  onMapClick,
  onBookmarkClick,
  onRightClick,
}: MapViewerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const projectMarkerRef = useRef<maplibregl.Marker | null>(null);
  const currentMapStyleRef = useRef<MapStyle>('standard');
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(17);

  const currentStage = stages[currentStageIndex] || null;
  const mapStyle: MapStyle = currentStage?.mapStyle || 'standard';

  const saveCameraState = useCallback(async () => {
    if (!mapRef.current || !project) return;
    
    const center = mapRef.current.getCenter();
    const currentZoom = mapRef.current.getZoom();
    const zoomLimits = getZoomLimits(currentMapStyleRef.current);
    
    // Clamp zoom to valid range before saving
    const clampedZoom = Math.max(zoomLimits.minZoom, Math.min(zoomLimits.maxZoom, currentZoom));
    
    const state: CameraState = {
      latitude: center.lat,
      longitude: center.lng,
      zoom: clampedZoom,
      pitch: mapRef.current.getPitch(),
      bearing: mapRef.current.getBearing(),
    };
    
    await cameraStorage.save(project.id, state);
  }, [project]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initMap = async () => {
      const savedCamera = await cameraStorage.get(project.id);
      
      const initialMapStyle: MapStyle = currentStage?.mapStyle || 'standard';
      currentMapStyleRef.current = initialMapStyle;
      const zoomLimits = getZoomLimits(initialMapStyle);
      
      // Clamp saved zoom to valid range
      let initialZoom = savedCamera?.zoom || 17;
      initialZoom = Math.max(zoomLimits.minZoom, Math.min(zoomLimits.maxZoom, initialZoom));
      
      const map = new maplibregl.Map({
        container: mapContainerRef.current!,
        style: mapStyleDefinitions[initialMapStyle],
        center: savedCamera 
          ? [savedCamera.longitude, savedCamera.latitude]
          : [project.longitude, project.latitude],
        zoom: initialZoom,
        minZoom: zoomLimits.minZoom,
        maxZoom: zoomLimits.maxZoom,
        pitch: savedCamera?.pitch || 0,
        bearing: savedCamera?.bearing || 0,
        maxPitch: 85,
      });

      map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
      
      map.on('load', () => {
        setIsMapLoaded(true);
        
        // Add project location pin (blue)
        const projectPinEl = document.createElement('div');
        projectPinEl.className = 'w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center shadow-lg transform -translate-x-1/2 -translate-y-full border-2 border-white';
        projectPinEl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
        
        projectMarkerRef.current = new maplibregl.Marker({ element: projectPinEl })
          .setLngLat([project.longitude, project.latitude])
          .addTo(map);
      });

      map.on('moveend', saveCameraState);
      map.on('zoom', () => {
        setCurrentZoom(map.getZoom());
      });
      map.on('zoomend', () => {
        setCurrentZoom(map.getZoom());
        saveCameraState();
      });
      map.on('pitchend', saveCameraState);
      map.on('rotateend', saveCameraState);

      mapRef.current = map;
    };

    initMap();

    return () => {
      if (projectMarkerRef.current) {
        projectMarkerRef.current.remove();
        projectMarkerRef.current = null;
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [project, saveCameraState, currentStage]);

  useEffect(() => {
    if (!mapRef.current || !isMapLoaded) return;

    const map = mapRef.current;

    const handleClick = (e: maplibregl.MapMouseEvent) => {
      if (isDropPinMode) {
        onMapClick(e.lngLat.lat, e.lngLat.lng);
      }
    };

    const handleContextMenu = (e: maplibregl.MapMouseEvent) => {
      e.preventDefault();
      if (onRightClick && currentStage) {
        onRightClick(e.lngLat.lat, e.lngLat.lng);
      }
    };

    map.on('click', handleClick);
    map.on('contextmenu', handleContextMenu);

    if (isDropPinMode) {
      map.getCanvas().style.cursor = 'crosshair';
    } else {
      map.getCanvas().style.cursor = '';
    }

    return () => {
      map.off('click', handleClick);
      map.off('contextmenu', handleContextMenu);
    };
  }, [isDropPinMode, onMapClick, onRightClick, currentStage, isMapLoaded]);

  useEffect(() => {
    if (!mapRef.current || !isMapLoaded) return;

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    bookmarks.forEach(bookmark => {
      const pinColor = getPinColor(bookmark.mediaUrl, bookmark.title, bookmark.notes);
      const el = document.createElement('div');
      el.className = 'w-8 h-8 rounded-full flex items-center justify-center shadow-lg cursor-pointer transform -translate-x-1/2 -translate-y-full border-2 border-white';
      el.style.backgroundColor = pinColor;
      el.innerHTML = createPinSVG('white');
      
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onBookmarkClick(bookmark);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([bookmark.longitude, bookmark.latitude])
        .addTo(mapRef.current!);
      
      markersRef.current.push(marker);
    });
  }, [bookmarks, onBookmarkClick, isMapLoaded]);

  // Update map style when stage changes
  useEffect(() => {
    if (!mapRef.current || !isMapLoaded || !currentStage) return;

    const newStyle = currentStage.mapStyle || 'standard';
    
    // Only change if different from current style
    if (currentMapStyleRef.current !== newStyle) {
      const savedCamera = mapRef.current.getCamera();
      const newZoomLimits = getZoomLimits(newStyle);
      
      // Clamp current zoom to new limits
      let clampedZoom = savedCamera.zoom;
      clampedZoom = Math.max(newZoomLimits.minZoom, Math.min(newZoomLimits.maxZoom, clampedZoom));
      
      currentMapStyleRef.current = newStyle;
      mapRef.current.setStyle(mapStyleDefinitions[newStyle]);
      
      // Update zoom limits
      mapRef.current.setMinZoom(newZoomLimits.minZoom);
      mapRef.current.setMaxZoom(newZoomLimits.maxZoom);
      
      // Wait for style to load, then restore camera state and re-add project pin
      mapRef.current.once('styledata', () => {
        if (mapRef.current && projectMarkerRef.current) {
          // Re-add project pin after style change
          projectMarkerRef.current.remove();
          const projectPinEl = document.createElement('div');
          projectPinEl.className = 'w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center shadow-lg transform -translate-x-1/2 -translate-y-full border-2 border-white';
          projectPinEl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
          
          projectMarkerRef.current = new maplibregl.Marker({ element: projectPinEl })
            .setLngLat([project.longitude, project.latitude])
            .addTo(mapRef.current);
        }
        
        if (mapRef.current) {
          mapRef.current.jumpTo({
            center: savedCamera.center,
            zoom: clampedZoom,
            pitch: savedCamera.pitch,
            bearing: savedCamera.bearing,
          });
        }
      });
    }
  }, [mapStyle, currentStage, isMapLoaded, project]);

  const handleZoomIn = () => {
    if (!mapRef.current) return;
    const currentZoom = mapRef.current.getZoom();
    const zoomLimits = getZoomLimits(currentMapStyleRef.current);
    
    if (currentZoom < zoomLimits.maxZoom) {
      mapRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (!mapRef.current) return;
    const currentZoom = mapRef.current.getZoom();
    const zoomLimits = getZoomLimits(currentMapStyleRef.current);
    
    if (currentZoom > zoomLimits.minZoom) {
      mapRef.current.zoomOut();
    }
  };
  
  const getZoomLimitsForCurrentStyle = () => getZoomLimits(currentMapStyleRef.current);
  const zoomLimits = getZoomLimitsForCurrentStyle();
  const isZoomInDisabled = currentZoom >= zoomLimits.maxZoom;
  const isZoomOutDisabled = currentZoom <= zoomLimits.minZoom;

  const handleResetBearing = () => {
    mapRef.current?.resetNorth({ duration: 500 });
  };

  const handleRecenter = () => {
    if (!mapRef.current) return;
    const zoomLimits = getZoomLimits(currentMapStyleRef.current);
    const targetZoom = Math.min(16, zoomLimits.maxZoom);
    
    mapRef.current.flyTo({
      center: [project.longitude, project.latitude],
      zoom: targetZoom,
      duration: 1000,
    });
  };

  const handleOverlayClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDropPinMode || !mapRef.current || !isMapLoaded) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const lngLat = mapRef.current.unproject([x, y]);
    onMapClick(lngLat.lat, lngLat.lng);
  }, [isDropPinMode, isMapLoaded, onMapClick]);

  return (
    <div className="fixed inset-0 pt-14 pb-36" data-testid="map-container">
      <div ref={mapContainerRef} className="w-full h-full" />
      
      {isDropPinMode && (
        <div 
          className="absolute inset-0 pt-14 pb-36 z-10 cursor-crosshair"
          onClick={handleOverlayClick}
          data-testid="map-click-overlay"
        >
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <Crosshair className="w-12 h-12 text-primary drop-shadow-lg" />
              <span className="bg-primary text-primary-foreground px-3 py-1.5 rounded-full text-sm font-medium shadow-lg">
                Tap to place pin
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="absolute top-20 left-4 flex flex-col gap-2 z-20">
        <Button
          size="icon"
          variant={isDropPinMode ? 'default' : 'secondary'}
          onClick={onToggleDropPin}
          data-testid="button-drop-pin"
        >
          <MapPin className="w-4 h-4" />
        </Button>
      </div>

      <div className="absolute bottom-40 right-4 flex flex-col gap-2 z-20">
        <Button
          size="icon"
          variant="secondary"
          onClick={handleRecenter}
          data-testid="button-recenter"
        >
          <Crosshair className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleResetBearing}
          data-testid="button-reset-bearing"
        >
          <Compass className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomIn}
          disabled={isZoomInDisabled}
          data-testid="button-zoom-in"
        >
          <Plus className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomOut}
          disabled={isZoomOutDisabled}
          data-testid="button-zoom-out"
        >
          <Minus className="w-4 h-4" />
        </Button>
      </div>

      {currentStage && (
        <div className="absolute top-20 right-16 bg-card/95 backdrop-blur-sm border border-card-border rounded-lg px-3 py-2 z-20">
          <span className="text-xs text-muted-foreground">Current Stage</span>
          <p className="text-sm font-semibold" data-testid="text-map-stage">{currentStage.name}</p>
        </div>
      )}
    </div>
  );
}
