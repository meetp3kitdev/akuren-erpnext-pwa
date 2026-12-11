import { useCallback, useEffect, useState } from 'react';

let globalDeferredPrompt = null;
const promptListeners = new Set();

function notifyPromptChange() {
  promptListeners.forEach((fn) => fn(globalDeferredPrompt));
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    globalDeferredPrompt = e;
    notifyPromptChange();
  });
  window.addEventListener('appinstalled', () => {
    globalDeferredPrompt = null;
    notifyPromptChange();
  });
}

function detectEnvironment() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isIos: false,
      isAndroid: false,
      isStandalone: false,
      isSafari: false,
      isInAppBrowser: false,
    };
  }

  const ua = navigator.userAgent || '';
  const isIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isStandalone =
    window.navigator.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches === true;
  const isInAppBrowser =
    /FBAN|FBAV|Instagram|WhatsApp|MicroMessenger|Line\/|GSA\/|LinkedInApp/i.test(ua) ||
    (isIos && /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua));
  const isSafari = isIos && /Safari/i.test(ua) && !isInAppBrowser;

  return { isIos, isAndroid, isStandalone, isSafari, isInAppBrowser };
}

const BANNER_DISMISSED_KEY = 'akuren_ios_install_banner_dismissed';

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(globalDeferredPrompt);
  const [env, setEnv] = useState(() => detectEnvironment());
  const [bannerDismissed, setBannerDismissed] = useState(
    () => sessionStorage.getItem(BANNER_DISMISSED_KEY) === '1'
  );

  useEffect(() => {
    const handler = (p) => setDeferredPrompt(p);
    promptListeners.add(handler);
    setDeferredPrompt(globalDeferredPrompt);
    setEnv(detectEnvironment());
    return () => {
      promptListeners.delete(handler);
    };
  }, []);

  const triggerNativeInstall = useCallback(async () => {
    if (!globalDeferredPrompt) return false;
    await globalDeferredPrompt.prompt();
    const choice = await globalDeferredPrompt.userChoice.catch(() => null);
    if (choice?.outcome === 'accepted') {
      globalDeferredPrompt = null;
      notifyPromptChange();
      return true;
    }
    return false;
  }, []);

  const dismissBanner = useCallback(() => {
    sessionStorage.setItem(BANNER_DISMISSED_KEY, '1');
    setBannerDismissed(true);
  }, []);

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const copyAppLink = useCallback(async () => {
    if (!appUrl) return false;
    try {
      await navigator.clipboard.writeText(appUrl);
      return true;
    } catch {
      return false;
    }
  }, [appUrl]);

  const shareApp = useCallback(async () => {
    if (!appUrl) return 'copied';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Akuren ERP',
          text: 'Open Akuren ERP Mobile App in Safari (iPhone) or Chrome (Android) to install:',
          url: appUrl,
        });
        return 'shared';
      } catch (err) {
        if (err?.name === 'AbortError') return 'cancelled';
      }
    }
    const ok = await copyAppLink();
    return ok ? 'copied' : 'failed';
  }, [appUrl, copyAppLink]);

  return {
    ...env,
    appUrl,
    canNativeInstall: Boolean(deferredPrompt),
    bannerDismissed,
    dismissBanner,
    triggerNativeInstall,
    shareApp,
    copyAppLink,
  };
}
