# Design Guidelines: Construction Progress Viewer

## Design Approach

**Selected Framework: Design System Approach (Material Design Principles)**

Rationale: This is a utility-focused, mobile-first professional application for construction data visualization. The project prioritizes:
- Efficiency and learnability for field workers
- Information density (maps, 3D models, data)
- Performance and reliability over visual novelty
- Consistent patterns for professional tools

Material Design's mobile-first patterns, clear hierarchy, and established touch interaction models align perfectly with construction industry needs.

---

## Typography System

**Font Stack:**
- Primary: Inter or Roboto (via Google Fonts CDN)
- Monospace: Roboto Mono (for coordinates, technical data)

**Scale:**
- Page Titles: text-2xl font-bold (project names, main headers)
- Section Headers: text-lg font-semibold (stage names, form sections)
- Body Text: text-base font-normal (descriptions, form labels)
- Supporting Text: text-sm (metadata, timestamps, secondary info)
- Technical Data: text-sm font-mono (lat/lng coordinates, measurements)
- Interactive Labels: text-sm font-medium (buttons, tabs)

---

## Layout & Spacing System

**Tailwind Spacing Primitives: 2, 4, 6, 8, 12, 16**

Application:
- Component padding: p-4, p-6
- Stack spacing: space-y-4, space-y-6
- Grid gaps: gap-4
- Section margins: mt-8, mb-8
- Touch targets: min-h-12 (48px minimum for mobile)
- Bottom navigation: h-16
- Form field spacing: space-y-6

**Container Strategy:**
- Full-width mobile viewport (no max-width constraints)
- Map/3D viewer: Full screen minus UI chrome
- Forms/lists: px-4 side padding for readability

---

## Component Library

### Navigation & Chrome

**Bottom Navigation Bar** (Primary - Mobile-First)
- Fixed bottom position with h-16
- 4 primary actions: Projects, Current View, Stages, Pins
- Icon + label pattern (Heroicons via CDN)
- Active state indicated with font-semibold

**Top App Bar**
- Fixed top with h-14
- Project name (truncated with ellipsis)
- Back button (left) + Menu (right)
- Optional action buttons (context-dependent)

### Map & Viewer Components

**Full-Screen Map Container**
- MapLibre GL JS canvas fills viewport
- Subtract top bar (h-14) and bottom nav (h-16)
- Touch gestures: pinch-zoom, pan, rotate

**3D Model Overlay**
- Three.js canvas layered over map
- Transparent background to see map through
- Touch controls maintained

**Timeline Slider**
- Floating overlay at bottom (above nav bar)
- Full-width horizontal slider
- Stage markers with labels
- Current stage indicator prominent
- Draggable thumb with haptic feedback indication

### Project Management

**Project List View**
- Card-based layout with gap-4
- Each card: Project name (text-lg font-semibold), site type badge, location preview (lat/lng in mono), last updated timestamp (text-sm)
- Tap entire card to open project
- Create Project FAB (floating action button) bottom-right

**Create/Edit Project Form**
- Full-screen modal overlay
- Close button top-right
- Form sections with space-y-6
- Input groups: Label (text-sm font-medium) above input
- Site type dropdown with all options visible
- Lat/lng inputs with monospace font
- Primary action button at bottom (w-full)

### Stage Management

**Stage List Interface**
- Chronological vertical list
- Drag handles for reordering (icon-left)
- Stage name + edit icon + upload status
- Add Stage button at bottom (w-full, outlined style)

**Stage Upload Interface**
- Stage header with name
- Two upload zones: "Drone Imagery (Map Layer)" and "3D Model (GLB/GLTF)"
- Drag-and-drop areas with dashed borders
- File name display after upload
- Progress indicators for processing

### Annotation System

**Pin Placement Mode**
- Tap "Drop Pin" button activates crosshair overlay
- Tap map/3D to place
- Immediate form appearance

**Annotation Form (Bottom Sheet)**
- Slides up from bottom
- Title input (required)
- Notes textarea (multiline)
- Media URL input (optional)
- Current stage auto-filled, read-only
- Save + Cancel buttons

**Pin Display on Map**
- Standard map marker icon
- Tap to view annotation detail
- Detail card: Title (text-lg), stage badge, notes, media preview

### Form Elements

**Text Inputs**
- Height: h-12
- Padding: px-4
- Border: border with rounded-lg
- Focus state: ring-2

**Select/Dropdown**
- Same styling as text inputs
- Chevron icon right-aligned

**Buttons**
- Primary: h-12, px-6, rounded-lg, font-medium
- Secondary: Same size, outlined variant
- Icon buttons: w-12 h-12, rounded-full
- FAB: w-14 h-14, rounded-full, fixed position

**File Upload Zones**
- Min height: min-h-32
- Dashed border-2
- Centered icon + text
- Active/hover state indicated

### Data Display

**Metadata Cards**
- Rounded-lg with p-4
- Label-value pairs in grid
- Labels: text-sm font-medium
- Values: text-base

**Stage Badges**
- Inline-flex, px-3 py-1
- Rounded-full
- text-xs font-medium

---

## Interaction Patterns

**Touch Targets:** Minimum 48px (h-12 or larger)

**Gestures:**
- Single tap: Select/activate
- Long press: Context menu (for pins)
- Pinch: Zoom (map/3D)
- Two-finger drag: Rotate 3D view
- Swipe: Dismiss bottom sheets

**Loading States:**
- Skeleton screens for lists
- Spinner overlay for processing
- Progress bars for uploads

**Empty States:**
- Icon + message + action button
- "No projects yet. Create your first project" pattern

---

## Icons

**Library: Heroicons (via CDN)**

Required icons:
- Navigation: Map, Cube (3D), Layers (stages), MapPin
- Actions: Plus, Upload, Camera, Edit, Trash, Check, X
- UI: ChevronLeft, ChevronRight, ChevronDown, Menu, Cog
- Status: Clock, CheckCircle, ExclamationCircle

---

## Critical Mobile Considerations

- All interactive elements meet 48px minimum touch target
- Forms use appropriate input types (number for lat/lng)
- Bottom sheets for overlays (easier thumb access)
- Swipe gestures for dismissal
- Fixed bottom navigation for thumb zone comfort
- Auto-zoom disabled on inputs to prevent viewport jumps