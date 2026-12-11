import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const HOME_SCROLL_KEY = "imagenow:home-scroll";

function readScrollY() {
  return window.scrollY || document.documentElement.scrollTop || 0;
}

function writeScrollY(y: number) {
  window.scrollTo({ top: y, left: 0, behavior: "auto" });
}

/**
 * Link externo com âncora (ex.: /#solucoes): pula direto para a seção e corrige a
 * posição enquanto imagens e animações acima dela ainda mudam a altura da página.
 * Para assim que a pessoa rolar por conta própria.
 */
function settleOnHash(id: string) {
  let stopped = false;
  const stop = () => {
    stopped = true;
  };
  const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  events.forEach((type) => window.addEventListener(type, stop, { passive: true, once: true }));

  const align = () => {
    if (stopped) return;
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (Math.abs(top) > 2) writeScrollY(readScrollY() + top);
  };

  const timers = [0, 150, 400, 800, 1400, 2200].map((ms) => window.setTimeout(align, ms));
  const onLoad = () => align();
  window.addEventListener("load", onLoad, { once: true });

  return () => {
    stop();
    timers.forEach((t) => window.clearTimeout(t));
    window.removeEventListener("load", onLoad);
    events.forEach((type) => window.removeEventListener(type, stop));
  };
}

/**
 * Restaura a posição da home ao voltar de /quem-somos
 * (em vez de sempre ir para o topo).
 */
export function useRouteScroll() {
  const location = useLocation();
  const prevPath = useRef(location.pathname);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    const firstLoad = isFirstLoad.current;
    isFirstLoad.current = false;
    if (firstLoad && location.hash.length > 1) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      prevPath.current = location.pathname;
      const cleanup = settleOnHash(decodeURIComponent(location.hash.slice(1)));
      const startedAt = performance.now();
      return () => {
        cleanup();
        // StrictMode desmonta e remonta na hora: deixa a segunda montagem refazer o ajuste.
        if (performance.now() - startedAt < 50) isFirstLoad.current = true;
      };
    }

    const prev = prevPath.current;
    const next = location.pathname;

    if (prev === "/" && next !== "/") {
      sessionStorage.setItem(HOME_SCROLL_KEY, String(readScrollY()));
    }

    const frame = window.requestAnimationFrame(() => {
      if (next === "/" && location.hash) {
        const id = location.hash.slice(1);
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        prevPath.current = next;
        return;
      }

      if (
        next === "/" &&
        (prev === "/quem-somos" || prev === "/parcerias") &&
        !location.hash
      ) {
        const raw = sessionStorage.getItem(HOME_SCROLL_KEY);
        const y = raw ? Number(raw) : 0;
        if (Number.isFinite(y) && y > 0) {
          writeScrollY(y);
          sessionStorage.removeItem(HOME_SCROLL_KEY);
        }
        prevPath.current = next;
        return;
      }

      if (next !== prev) {
        writeScrollY(0);
      }

      prevPath.current = next;
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);
}
