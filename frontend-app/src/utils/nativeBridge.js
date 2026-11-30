// Helper to safely talk to Android Java Native WebView Bridge
export const NativeBridge = {
  // Check if running inside Android WebView with bridge attached
  isAvailable() {
    return typeof window !== 'undefined' && Boolean(window.AndroidBridge);
  },

  // Trigger Android native Toast
  showToast(message) {
    if (this.isAvailable() && typeof window.AndroidBridge.showToast === 'function') {
      window.AndroidBridge.showToast(message);
    } else {
      console.log('📱 [Web Fallback Toast]:', message);
      // Fallback web alert/banner
      const toastEl = document.createElement('div');
      toastEl.innerText = message;
      toastEl.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white border border-pink-500/40 px-4 py-2 rounded-full text-xs font-semibold shadow-2xl z-50 animate-bounce';
      document.body.appendChild(toastEl);
      setTimeout(() => toastEl.remove(), 2500);
    }
  },

  // Trigger vibration via bridge
  vibrate(durationMs = 50) {
    if (this.isAvailable() && typeof window.AndroidBridge.vibrate === 'function') {
      window.AndroidBridge.vibrate(durationMs);
    } else if (navigator.vibrate) {
      navigator.vibrate(durationMs);
    }
  },

  // Get Android client version
  getAppVersion() {
    if (this.isAvailable() && typeof window.AndroidBridge.getAppVersion === 'function') {
      return window.AndroidBridge.getAppVersion();
    }
    return 'Web-Dev-1.0';
  }
};
