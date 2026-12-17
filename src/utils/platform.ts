const memoryStorageFallback = new Map<string, string>();

function getWebStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function safeStorageGet(key: string): string | null {
  const storage = getWebStorage();
  if (storage) {
    try {
      const value = storage.getItem(key);
      if (value !== null) return value;
    } catch {
      // Fallback cleanly when Private Browsing / WebView blocks Storage access
    }
  }
  return memoryStorageFallback.get(key) ?? null;
}

export function safeStorageSet(key: string, value: string): void {
  memoryStorageFallback.set(key, value);
  const storage = getWebStorage();
  if (!storage) return;
  try {
    storage.setItem(key, value);
  } catch {
    // Ignore QuotaExceededError / SecurityError in strict privacy modes; session state stays in memory
  }
}

export function safeStorageRemove(key: string): void {
  memoryStorageFallback.delete(key);
  const storage = getWebStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Copies text to the OS clipboard across Chrome, Safari, Firefox, Edge,
 * iOS/Android WebViews, and non-HTTPS local network origins.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);

    const selection = document.getSelection();
    const prevRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);

    if (selection && prevRange) {
      selection.removeAllRanges();
      selection.addRange(prevRange);
    }
    return ok;
  } catch {
    return false;
  }
}

/**
 * Accurately detects phones and touch tablets (including iPadOS 13+ which reports Macintosh UA).
 */
export function isTouchMobileDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const uaDataMobile = (navigator as Navigator & { userAgentData?: { mobile?: boolean } })
    .userAgentData?.mobile;

  if (uaDataMobile) return true;
  if (/Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return true;

  // iPadOS 13+ reports Macintosh platform with >1 touch points
  const isIPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (isIPadOs) return true;

  try {
    return Boolean(
      window.matchMedia?.('(hover: none) and (pointer: coarse)').matches && window.innerWidth < 1024
    );
  } catch {
    return false;
  }
}

export function isAppleTouchDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/i.test(ua) || isIPadOs;
}

export function smoothScrollToTop(): void {
  if (typeof window === 'undefined') return;
  try {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch {
    window.scrollTo(0, 0);
  }
}

export function smoothScrollToElement(id: string, fallbackTop = 280): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) {
    try {
      window.scrollTo({ top: fallbackTop, behavior: 'smooth' });
    } catch {
      window.scrollTo(0, fallbackTop);
    }
    return;
  }

  try {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch {
    el.scrollIntoView();
  }
}
