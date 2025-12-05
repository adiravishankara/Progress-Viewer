# Changelog

## [2025-01-XX] - Timeline Redesign & Projects Page Overhaul

### Improved
- **Timeline Slider**: Redesigned with glassmorphism effect:
  - Smaller, more compact design (centered, max-width)
  - Glass-like appearance with backdrop blur and transparency
  - White/translucent styling that doesn't obstruct map content
  - Reduced padding and height for minimal footprint
  
- **Projects Page**: Complete redesign with split layout:
  - Projects list on left side (50% width)
  - Interactive map view on right side (50% width)
  - Projects automatically sorted by most recently used (updatedAt)
  - Map shows blue pins for each project location
  - Hover effect: Map flies to project location when hovering over project card
  - Visual feedback: Hovered project card highlights with ring and scale
  - Corresponding map marker scales up and highlights on hover
  - Smooth map animations with 800ms duration

## [2025-01-XX] - Zoom Limits Enforcement

### Fixed
- **Zoom Limits**: Enforced zoom limits based on map style:
  - Standard/Satellite/Outdoors: 0-19
  - Terrain: 0-17
  - Map automatically clamps zoom to valid ranges
  - Zoom buttons disabled when at min/max limits
  - Scroll wheel and pinch gestures respect limits
  - Saved camera state zoom is clamped to valid range when restored

## [2025-01-XX] - Map Enhancements: Project Pin, Color-Coded Bookmarks, Right-Click, and Map Styles

### Added
- **Project Location Pin**: Blue pin now marks the project location on the map
- **Color-Coded Bookmark Pins**: 
  - Blue: Project location (starting pin)
  - Green: Video bookmarks (mp4, webm, youtube, vimeo, etc.)
  - Yellow: Image bookmarks (jpg, png, gif, etc.)
  - Red: Issue bookmarks (no media, contains "issue"/"problem"/"error")
  - Gray: Default/other bookmarks
- **Right-Click to Add Pin**: Right-click anywhere on the map to add a pin for the current stage
- **Map Style Selection**: Each stage can now have its own map style:
  - Standard (OpenStreetMap)
  - Satellite (Esri World Imagery)
  - Terrain (OpenTopoMap)
  - Outdoors (OpenStreetMap variant)
- **Map Style Dropdown**: Added map style selector in stage list for easy stage-specific map configuration
- **Automatic Map Style Switching**: Map automatically switches to the selected style when changing stages

### Enhanced
- **Pin Color Detection**: Smart detection of media type based on file extension and URL patterns
- **Map Style Persistence**: Map styles are stored per stage and persist across sessions

## [2025-01-XX] - Local Development Setup & Address Search Improvements

### Fixed
- **Windows Compatibility**: Fixed server startup issue on Windows by:
  - Using `127.0.0.1` instead of `0.0.0.0` on Windows platforms
  - Removing `reusePort` option which is not supported on Windows
  - Updated `server/index.ts` to detect platform and adjust listen options accordingly

- **Cross-Platform Scripts**: Updated `package.json` scripts to use `cross-env` for environment variable handling, ensuring compatibility across Windows, macOS, and Linux

- **Missing Dependency**: Added `nanoid` package required by `server/vite.ts` for template cache busting

### Improved
- **Address Search**: Enhanced address search functionality with:
  - Autocomplete/search suggestions as user types (appears after 3+ characters)
  - Debounced search requests (500ms delay) to reduce API calls
  - Better error handling and retry logic with rate limit detection
  - Multiple result options in dropdown for better user experience
  - Automatic coordinate setting when address is selected from suggestions
  - Improved rate limiting compliance with Nominatim API (1 request/second minimum)
  - Click-outside-to-close functionality for suggestion dropdown
  - Visual loading indicator during search

