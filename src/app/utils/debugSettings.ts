export const DEBUG_OVERLAY_KEY = 'timelineDebugOverlay';
export const DEBUG_OVERLAY_EVENT = 'timeline-debug-overlay-change';

export function getDebugOverlayEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(DEBUG_OVERLAY_KEY) === '1';
}

export function setDebugOverlayEnabled(enabled: boolean) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEBUG_OVERLAY_KEY, enabled ? '1' : '0');
  window.dispatchEvent(new CustomEvent(DEBUG_OVERLAY_EVENT, { detail: enabled }));
}
