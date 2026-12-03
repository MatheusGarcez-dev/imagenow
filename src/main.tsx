import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/globals.css";

let mounted = false;

function mount() {
  if (mounted) return;
  mounted = true;
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

// Dois frames: garante que o navegador já pintou o banner estático.
function mountAfterPaint() {
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(mount, 0)));
}

// O index.html traz uma prévia estática do hero. Esperamos o banner dela ser pintado
// antes de o React assumir: assim a imagem principal aparece sem depender do JavaScript.
const shellImage = document.querySelector<HTMLImageElement>("#root .hero img");

const supportsLcp =
  typeof PerformanceObserver !== "undefined" &&
  PerformanceObserver.supportedEntryTypes?.includes("largest-contentful-paint");

if (shellImage && supportsLcp) {
  // Chrome/Edge: monta assim que o navegador confirma que pintou o banner.
  const observer = new PerformanceObserver((list) => {
    const painted = list
      .getEntries()
      .some((entry) => (entry as PerformanceEntry & { url?: string }).url?.includes("banner-1-hero"));
    if (painted) {
      observer.disconnect();
      mountAfterPaint();
    }
  });
  observer.observe({ type: "largest-contentful-paint", buffered: true });
  // Rede lenta: não segura o site por mais de 2,5 s.
  setTimeout(mount, 2500);
} else if (shellImage) {
  const ready = shellImage.complete
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        shellImage.addEventListener("load", () => resolve(), { once: true });
        shellImage.addEventListener("error", () => resolve(), { once: true });
      });
  void ready
    .then(() => shellImage.decode().catch(() => undefined))
    .then(mountAfterPaint);
  setTimeout(mount, 2500);
} else {
  mount();
}
