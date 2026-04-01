/** Dispatched after milestone / contract data changes so cache consumers can refetch in background. */
export const EMPOWISE_PROJECTS_CACHE_EVENT = 'empowise:invalidate-projects-cache';

export function dispatchProjectsCacheInvalidate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EMPOWISE_PROJECTS_CACHE_EVENT));
  }
}
