import type { MapStyle } from '@shared/schema';
import type { StyleSpecification } from 'maplibre-gl';

/**
 * Zoom limits for each map style based on tile service capabilities
 */
export const mapZoomLimits: Record<MapStyle, { minZoom: number; maxZoom: number }> = {
  standard: { minZoom: 0, maxZoom: 19 },
  satellite: { minZoom: 0, maxZoom: 19 },
  terrain: { minZoom: 0, maxZoom: 17 },
  outdoors: { minZoom: 0, maxZoom: 19 },
};

/**
 * Get zoom limits for a given map style
 */
export function getZoomLimits(style: MapStyle): { minZoom: number; maxZoom: number } {
  return mapZoomLimits[style];
}

export const mapStyleDefinitions: Record<MapStyle, StyleSpecification> = {
  standard: {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '&copy; OpenStreetMap contributors',
      },
    },
    layers: [
      {
        id: 'osm-tiles',
        type: 'raster',
        source: 'osm',
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  },
  satellite: {
    version: 8,
    sources: {
      'satellite': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        ],
        tileSize: 256,
        attribution: '&copy; Esri',
      },
    },
    layers: [
      {
        id: 'satellite-tiles',
        type: 'raster',
        source: 'satellite',
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  },
  terrain: {
    version: 8,
    sources: {
      'terrain': {
        type: 'raster',
        tiles: [
          'https://tile.opentopomap.org/{z}/{x}/{y}.png'
        ],
        tileSize: 256,
        attribution: '&copy; OpenTopoMap contributors',
      },
    },
    layers: [
      {
        id: 'terrain-tiles',
        type: 'raster',
        source: 'terrain',
        minzoom: 0,
        maxzoom: 17,
      },
    ],
  },
  outdoors: {
    version: 8,
    sources: {
      'outdoors': {
        type: 'raster',
        tiles: [
          'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
        ],
        tileSize: 256,
        attribution: '&copy; OpenStreetMap contributors',
      },
    },
    layers: [
      {
        id: 'outdoors-tiles',
        type: 'raster',
        source: 'outdoors',
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  },
};

