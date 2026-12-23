import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export async function triggerTabOrThemeHaptic() {
  if (Capacitor.isNativePlatform()) {
    try {
      // Heavy gives a tight, solid thud on linear motors like the Pixel 7a.
      // If it feels too strong, swap ImpactStyle.Heavy to ImpactStyle.Medium.
      await Haptics.impact({ style: ImpactStyle.Heavy });
      return;
    } catch {
      // Fall back below only if the native plugin fails
    }
  }

  // Fallback for browser testing only (keeps it ultra-short)
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(8);
  }
}
