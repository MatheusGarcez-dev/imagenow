import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { contexts } from "@/data/services";
import { Reveal } from "@/components/ui/Reveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./ContextCardsSection.css";

const AUTO_MS = 5000;

export function ContextCardsSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const labelId = useId();
  const reduced = useReducedMotion();
  const total = contexts.length;

  const goTo = useCallback(
    (index: number) => {
      setActive(((index % total) + total) % total);
    },
    [total],
  );

  const next = useCallback(() => goTo(active + 1), [active, goTo]);
  const prev = useCallback(() => goTo(active - 1), [active, goTo]);

  useEffect(() => {
    if (reduced || paused || total < 2) return;

    let id: number | undefined;
    const mq = window.matchMedia("(max-width: 899px)");

    const start = () => {
      if (!mq.matches) return;
      id = window.setInterval(() => {
        setActive((current) => (current + 1) % total);
      }, AUTO_MS);
    };

    const stop = () => {
      if (id != null) window.clearInterval(id);
      id = undefined;
    };

    const onChange = () => {
      stop();
      start();
    };

    start();
    mq.addEventListener("change", onChange);
    return () => {
      stop();
      mq.removeEventListener("change", onChange);
    };
  }, [paused, reduced, total]);

  const current = contexts[active];
  const gridRef = useRef<HTMLDivElement>(null);

  // Tablet/touch (texto sempre visível): iguala a altura do bloco de texto
  // entre os cards, para títulos, textos e "Ver soluções" ficarem alinhados.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const hoverMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const columnsMq = window.matchMedia("(min-width: 900px)");

    const equalize = () => {
      const wraps = Array.from(
        grid.querySelectorAll<HTMLElement>(".contexts__panel-text-wrap"),
      );
      wraps.forEach((el) => (el.style.minHeight = ""));
      if (hoverMq.matches || !columnsMq.matches) return;
      const max = Math.max(...wraps.map((el) => el.getBoundingClientRect().height));
      wraps.forEach((el) => (el.style.minHeight = `${Math.ceil(max)}px`));
    };

    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(equalize);
    };

    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(grid);
    // O texto pode mudar de altura sem o grid mudar (ex.: troca de fonte).
    grid
      .querySelectorAll(".contexts__panel-text")
      .forEach((el) => observer.observe(el));
    hoverMq.addEventListener("change", schedule);
    columnsMq.addEventListener("change", schedule);
    document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      hoverMq.removeEventListener("change", schedule);
      columnsMq.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <section className="contexts" aria-labelledby="contexts-title">
      <div className="wrap">
        <Reveal variant="fade-up" className="contexts__header">
          <h2 id="contexts-title" className="font-display section-heading contexts__title">
            <span className="title-accent">Soluções</span> para cada tipo de projeto.
          </h2>
        </Reveal>
      </div>

      {/* Mobile: carrossel estilo card */}
      <div className="contexts__mobile wrap">
        <div
          className="contexts-carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) {
              setPaused(false);
            }
          }}
          onTouchStart={(event) => {
            touchStartX.current = event.changedTouches[0]?.clientX ?? null;
            setPaused(true);
          }}
          onTouchEnd={(event) => {
            const start = touchStartX.current;
            const end = event.changedTouches[0]?.clientX;
            touchStartX.current = null;
            setPaused(false);
            if (start == null || end == null) return;
            const delta = end - start;
            if (Math.abs(delta) < 48) return;
            if (delta < 0) next();
            else prev();
          }}
        >
          <div className="contexts-carousel__card">
            {contexts.map((item, index) => (
              <div
                key={item.id}
                className={`contexts-carousel__slide${index === active ? " is-active" : ""}`}
                aria-hidden={index !== active}
              >
                <img
                  src={item.image}
                  alt=""
                  width={900}
                  height={1125}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
            <div className="contexts-carousel__scrim" aria-hidden="true" />
            <div className="contexts-carousel__copy">
              <div className="contexts-carousel__title-row">
                <h3 id={labelId} className="font-display contexts-carousel__title">
                  {current.title}
                </h3>
              </div>
              <p className="contexts-carousel__text">{current.text}</p>
              <a href="#solucoes" className="contexts-carousel__cta">
                Ver soluções
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <button
            type="button"
            className="contexts-carousel__nav contexts-carousel__nav--prev"
            aria-label="Contexto anterior"
            onClick={prev}
          >
            <ChevronLeft size={22} strokeWidth={2} aria-hidden />
          </button>
          <button
            type="button"
            className="contexts-carousel__nav contexts-carousel__nav--next"
            aria-label="Próximo contexto"
            onClick={next}
          >
            <ChevronRight size={22} strokeWidth={2} aria-hidden />
          </button>

          <div
            className="contexts-carousel__dots"
            role="tablist"
            aria-label="Contextos de atuação"
          >
            {contexts.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-label={item.title}
                className={`contexts-carousel__dot${index === active ? " is-active" : ""}`}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Desktop: painéis full-bleed */}
      <div ref={gridRef} className="contexts__grid">
        {contexts.map((item) => (
          <article
            key={item.id}
            className={`contexts__panel contexts__panel--${item.tone}`}
          >
            <div className="contexts__media" aria-hidden="true">
              <img
                src={item.image}
                alt=""
                width={900}
                height={1200}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="contexts__scrim" aria-hidden="true" />
            <div className="contexts__copy">
              <h3 className="font-display contexts__panel-title">{item.title}</h3>
              <div className="contexts__panel-text-wrap">
                <p className="contexts__panel-text">{item.text}</p>
                <a href="#solucoes" className="contexts__cta">
                  Ver soluções
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
