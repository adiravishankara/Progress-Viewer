# Construction Progress Viewer

## Overview

A mobile-first WebGL application for visualizing construction site progress through geospatial 3D data. The application allows users to view construction projects across different stages using interactive maps, 3D models, and timeline controls. Built with React, Three.js for 3D rendering, MapLibre GL JS for mapping, and designed specifically for field workers to track and compare construction progress over time.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**Routing**: Wouter (lightweight client-side routing)

**State Management**: 
- React hooks for local component state
- TanStack Query (React Query) for asynchronous state management
- LocalForage for persistent client-side storage (projects, stages, bookmarks, camera states)

**UI Framework**: 
- shadcn/ui components built on Radix UI primitives
- Tailwind CSS for styling with custom design system
- Material Design principles for mobile-first interactions

**3D Visualization**:
- Three.js for WebGL rendering of 3D models
- GLTFLoader for loading .glb/.gltf model files
- OrbitControls for camera manipulation

**Mapping**:
- MapLibre GL JS for 2D base maps and geospatial context
- Custom integration layer between MapLibre and Three.js for geo-anchored 3D overlays

**Form Management**:
- React Hook Form with Zod validation
- @hookform/resolvers for schema validation integration

**Key Design Patterns**:
- Component composition with shadcn/ui primitives
- Custom hooks for data management (useProjects, useStages, useBookmarks)
- Separation of concerns between map viewer, model viewer, and UI controls
- Persistent camera state across stage transitions for direct visual comparison

### Backend Architecture

**Server Framework**: Express.js with TypeScript

**File Upload**: 
- Multer middleware for handling multipart/form-data
- File size limit: 100MB
- Supported formats: .tif, .tiff, .png, .jpg, .jpeg, .geotiff (imagery), .glb, .gltf (models)

**Storage Strategy**:
- Local filesystem storage in uploads/ directory
- Separated directories for imagery and models
- UUID-based filenames to prevent conflicts
- File serving through static routes

**API Structure**:
- RESTful endpoints for file uploads
- `/api/upload/imagery` - drone imagery upload
- `/api/upload/model` - 3D model upload
- Files served via `/api/uploads/:type/:filename`

**Build Process**:
- esbuild for server bundling with dependency allowlist
- Vite for client bundling
- Development mode with HMR support
- Production build outputs to dist/

### Data Storage Solutions

**Client-Side Storage** (LocalForage with IndexedDB):
- **Projects Store**: Project metadata including name, type, coordinates, timestamps
- **Stages Store**: Stage information with order, file URLs, indexed by projectId
- **Bookmarks Store**: User annotations with location, notes, media, indexed by projectId
- **Camera Store**: Persistent camera positions (lat/lng, zoom, pitch, bearing) per project

**Schema Design**:
- UUID-based primary keys for all entities
- Zod schemas for runtime validation and TypeScript type inference
- Hierarchical relationships: Project → Stages, Project → Bookmarks
- ISO datetime strings for timestamps

**Data Flow**:
- No database backend; all data persists in browser LocalStorage/IndexedDB
- File uploads return URLs that are stored in stage records
- Camera state automatically saved on map interactions and restored on stage changes

### Authentication and Authorization

**Current Implementation**: None - this is a local-first, single-user application

**Future Considerations**: Authentication system would be needed if transitioning to multi-user cloud deployment

### Critical Architectural Decisions

**Camera Persistence Strategy**:
- Problem: Users need to compare construction progress across stages from the same viewpoint
- Solution: Strict camera state preservation using LocalForage storage
- Implementation: Camera position saved on every map interaction, restored when switching stages
- Benefit: Enables direct visual comparison without manual repositioning

**Client-Side Storage Choice**:
- Problem: Need offline-capable storage for mobile field work
- Solution: LocalForage (IndexedDB) instead of server database
- Trade-offs: No synchronization between devices, but enables offline functionality
- Alternative considered: Server-side PostgreSQL (schema present but unused)

**Mobile-First Design**:
- Problem: Target users are field workers on mobile devices
- Solution: Touch-optimized UI with Material Design patterns, 48px minimum touch targets
- Layout: Bottom navigation, full-screen map/3D viewer, slide-up sheets for forms
- Performance: Careful WebGL resource management for mobile GPUs

**File Upload Strategy**:
- Problem: Large geospatial files (GeoTIFF, 3D models) need efficient handling
- Solution: Direct file uploads with client-side URL storage, no preprocessing
- Limitation: 100MB file size limit to balance capability and performance
- Alternative considered: Cloud storage with CDN (not implemented for simplicity)

**Stage Timeline Implementation**:
- Problem: Need intuitive way to navigate temporal construction data
- Solution: Custom slider component with pointer event handling
- Key feature: Immediate model swapping on stage change while maintaining camera
- UX: Visual timeline with stage names and drag interaction

## External Dependencies

### Third-Party Libraries

**UI Components**: @radix-ui/* packages (accordion, alert-dialog, avatar, checkbox, dialog, dropdown-menu, label, popover, select, separator, slider, switch, tabs, toast, tooltip)

**Styling**: 
- tailwindcss with autoprefixer
- class-variance-authority for component variants
- clsx and tailwind-merge for className composition

**3D Graphics**:
- three.js (version ^0.181.0)
- GLTFLoader and OrbitControls from three/examples

**Mapping**: 
- maplibre-gl with CSS
- Custom geo-anchoring logic for 3D model overlay

**Form Handling**:
- react-hook-form
- @hookform/resolvers
- zod for schema validation
- zod-validation-error for user-friendly error messages

**Data Management**:
- @tanstack/react-query for async state
- localforage for IndexedDB abstraction
- uuid for unique ID generation
- date-fns for date formatting

**Development Tools**:
- vite with @vitejs/plugin-react
- tsx for TypeScript execution
- drizzle-kit for potential database migrations
- @replit/* plugins for development environment

### External Services

**Nominatim Geocoding API**: 
- OpenStreetMap's free geocoding service
- Used to convert project addresses to lat/lng coordinates
- Provides search suggestions as user types addresses
- Located in: `client/src/lib/geocode.ts`

**Font Loading**: Google Fonts CDN for Inter, Roboto, Roboto Mono typefaces

**Map Tiles**: MapLibre GL JS uses OpenStreetMap raster tiles via XYZ endpoint

**Future Integration Points**:
- Cloud storage for file uploads (S3, CloudFlare R2)
- Authentication provider (Auth0, Clerk, etc.)
- PostgreSQL database (schema and ORM ready via Drizzle)
- Real-time synchronization (WebSockets infrastructure present)

### Database Schema (Prepared but Unused)

**Drizzle ORM Configuration**: 
- Configured for PostgreSQL dialect
- Schema location: shared/schema.ts
- Migration output: ./migrations/
- Connection via DATABASE_URL environment variable

**Schema Design Ready for Migration**:
- Projects table with address-based location (address string + lat/lng from geocoding)
- Stages table with file URLs and ordering
- Bookmarks table with location and media
- All using UUID primary keys and ISO timestamps

## Recent Changes (December 2025)

- Enhanced project creation to use address input with auto-geocoding via Nominatim API
- Project list now displays human-readable addresses instead of raw coordinates
- Map viewer defaults to top-down view (pitch: 0) for clearer construction site visibility
- Added click overlay for drop-pin mode to improve testing framework compatibility