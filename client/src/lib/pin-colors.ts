/**
 * Determines pin color based on bookmark media type
 */
export function getPinColor(mediaUrl: string | null | undefined, title?: string, notes?: string | null): string {
  // If no media, check if it's an issue
  if (!mediaUrl) {
    const text = `${title || ''} ${notes || ''}`.toLowerCase();
    if (text.includes('issue') || text.includes('problem') || text.includes('error')) {
      return '#ef4444'; // red
    }
    return '#6b7280'; // gray/default
  }

  // Check file extension or URL pattern for media type
  const url = mediaUrl.toLowerCase();
  
  // Video extensions
  if (url.match(/\.(mp4|webm|mov|avi|mkv|flv|wmv|m4v|3gp)(\?|$)/)) {
    return '#22c55e'; // green
  }
  
  // Image extensions
  if (url.match(/\.(jpg|jpeg|png|gif|bmp|webp|svg|tiff|tif)(\?|$)/)) {
    return '#eab308'; // yellow
  }
  
  // Video hosting URLs
  if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com')) {
    return '#22c55e'; // green
  }
  
  // Image hosting URLs
  if (url.includes('imgur.com') || url.includes('flickr.com') || url.includes('unsplash.com')) {
    return '#eab308'; // yellow
  }
  
  return '#6b7280'; // gray/default
}

/**
 * Creates a pin icon SVG with custom color
 */
export function createPinSVG(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
}

