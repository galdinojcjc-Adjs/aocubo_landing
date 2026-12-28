import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Inicializa Google Tag (GA4 / Google Ads) somente se VITE_GA_MEASUREMENT_ID estiver configurado
const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
if (gaId && typeof window !== "undefined") {
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(script);

  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function (...args: unknown[]) {
    w.dataLayer!.push(args);
  };
  w.gtag("js", new Date());
  w.gtag("config", gaId);
}

// Inicializa Meta Pixel (Facebook / Instagram Ads) somente se VITE_META_PIXEL_ID estiver configurado
const pixelId = import.meta.env.VITE_META_PIXEL_ID as string | undefined;
if (pixelId && typeof window !== "undefined") {
  const w = window as unknown as {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string };
    _fbq?: unknown;
  };
  if (!w.fbq) {
    const n: any = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args);
      else n.queue.push(args);
    };
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    w.fbq = n;
    w._fbq = n;
    const t = document.createElement("script");
    t.async = true;
    t.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(t);
  }
  w.fbq!("init", pixelId);
  w.fbq!("track", "PageView");
}

createRoot(document.getElementById("root")!).render(<App />);

// Register Service Worker for PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
