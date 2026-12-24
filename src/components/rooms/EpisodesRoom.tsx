"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ExternalLink, Github, RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStoryStore } from "@/src/animation/storyStore";
import { useItomScene } from "@/src/context/ItomSceneContext";
import { PROFILE } from "@/src/data/profile";
import { PROJECTS } from "@/src/data/projects";
import type { ProjectItem } from "@/src/data/types";
import WorkBendCanvas from "./WorkBendCanvas";

gsap.registerPlugin(ScrollTrigger);

export default function EpisodesRoom() {
  const { exitRoom, triggerDoorTransition } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);

  const [orderedProjects, setOrderedProjects] = useState<ProjectItem[]>(PROJECTS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [localClock, setLocalClock] = useState("10:00 in India");

  // Continuous scrubbed transition state synced directly to ScrollTrigger
  const progressRef = useRef(0);
  const [textState, setTextState] = useState<{ idx: number; opacity: number; translateY: number }>({
    idx: 0,
    opacity: 1,
    translateY: 0,
  });

  const pinTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const timeStr = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      setLocalClock(`${timeStr} in India`);
    };
    updateClock();
    const id = window.setInterval(updateClock, 20000);
    return () => window.clearInterval(id);
  }, []);

  // GSAP ScrollTrigger Scrubbing across the 600vh track (100vh per project transition, looping back to 0)
  useEffect(() => {
    if (selectedId) return;
    const track = pinTrackRef.current;
    if (!track) return;
    const scroller = (track.closest('[tabindex="-1"]') as HTMLElement | null) ?? window;
    const total = orderedProjects.length;

    const st = ScrollTrigger.create({
      trigger: track,
      scroller,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.12,
      onUpdate: (self) => {
        // Maps 0..1 across N full transitions (0..N, wrapping N -> 0 seamlessly at bottom)
        const p = self.progress * total;
        progressRef.current = p;

        const baseIdx = Math.floor(p) % total;
        const t = p - Math.floor(p);
        const displayIdx = (t >= 0.5 ? baseIdx + 1 : baseIdx) % total;

        // Snappy mid-transition fade out -> swap -> fade in
        let opacity = 1;
        let translateY = 0;
        if (t >= 0.28 && t < 0.5) {
          const k = (t - 0.28) / 0.22;
          opacity = 1 - k;
          translateY = -8 * k;
        } else if (t >= 0.5 && t <= 0.72) {
          const k = (t - 0.5) / 0.22;
          opacity = k;
          translateY = 8 * (1 - k);
        }

        setTextState((prev) => {
          if (
            prev.idx === displayIdx &&
            Math.abs(prev.opacity - opacity) < 0.02 &&
            Math.abs(prev.translateY - translateY) < 0.4
          ) {
            return prev;
          }
          return { idx: displayIdx, opacity, translateY };
        });
      },
    });

    return () => {
      st.kill();
    };
  }, [orderedProjects.length, selectedId]);

  const scrollToProjectStep = useCallback(
    (targetStep: number) => {
      const track = pinTrackRef.current;
      if (!track) return;
      const scroller = track.closest('[tabindex="-1"]') as HTMLElement | null;
      if (!scroller) return;
      const maxTrack = Math.max(1, track.offsetHeight - scroller.clientHeight);
      const frac = Math.min(1, Math.max(0, targetStep / orderedProjects.length));
      const destY = track.offsetTop + frac * maxTrack;
      scroller.scrollTo({ top: destY, behavior: "smooth" });
    },
    [orderedProjects.length]
  );

  const handleMix = () => {
    import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playPaperFlip());
    setOrderedProjects((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    const nextIdx = (textState.idx + 1) % orderedProjects.length;
    progressRef.current = nextIdx;
    setTextState({ idx: nextIdx, opacity: 1, translateY: 0 });
  };

  const detailIdx = selectedId ? orderedProjects.findIndex((p) => p.id === selectedId) : -1;
  const detailProject = detailIdx >= 0 ? orderedProjects[detailIdx] : null;
  const activeProject = orderedProjects[textState.idx] ?? orderedProjects[0];

  const openProjectDirect = useCallback((proj: ProjectItem) => {
    const dest = proj.liveDemoUrl || proj.githubUrl;
    if (dest) {
      window.open(dest, "_blank", "noopener,noreferrer");
    } else {
      setSelectedId(proj.id);
    }
  }, []);

  // Keyboard navigation when viewing Case Study detail
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxImage && e.key === "Escape") {
        e.preventDefault();
        setLightboxImage(null);
        return;
      }
      if (!detailProject) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setSelectedId(null);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setSelectedId(orderedProjects[(detailIdx + 1) % orderedProjects.length].id);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSelectedId(orderedProjects[(detailIdx - 1 + orderedProjects.length) % orderedProjects.length].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailIdx, detailProject, lightboxImage, orderedProjects]);

  if (detailProject) {
    const nextProject = orderedProjects[(detailIdx + 1) % orderedProjects.length];
    return (
      <div
        className="min-h-screen w-full bg-[#FAF8F4] px-5 pt-6 pb-20 text-[#0D0E12] sm:px-10"
        style={{ fontFamily: "var(--font-manrope), system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-[1360px] space-y-12">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0D0E12]/15 pb-4">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex cursor-pointer items-center gap-2 border-2 border-[#0D0E12] bg-white px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase transition hover:bg-[#0D0E12] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Selected Work</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedId(orderedProjects[(detailIdx - 1 + orderedProjects.length) % orderedProjects.length].id)}
                aria-label="Previous project"
                className="flex h-9 w-9 cursor-pointer items-center justify-center border-2 border-[#0D0E12] bg-white transition hover:bg-[#0D0E12] hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-mono text-xs font-bold">
                {detailProject.num} / 0{orderedProjects.length}
              </span>
              <button
                type="button"
                onClick={() => setSelectedId(nextProject.id)}
                aria-label="Next project"
                className="flex h-9 w-9 cursor-pointer items-center justify-center border-2 border-[#0D0E12] bg-white transition hover:bg-[#0D0E12] hover:text-white"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-[#0D0E12] px-3 py-1 font-mono text-[11px] font-bold tracking-[0.16em] text-white uppercase">
                PROJECT {detailProject.num} · {detailProject.year}
              </span>
              <span className="border border-[#0D0E12]/30 bg-[#DCE4CC] px-3 py-1 font-mono text-[11px] font-bold text-[#0D0E12] uppercase">
                {detailProject.status}
              </span>
            </div>
            <h1 className="text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.98] font-normal tracking-[-0.035em] text-[#0D0E12] uppercase">
              {detailProject.title}
            </h1>
            <p className="max-w-3xl text-base leading-relaxed font-medium text-[#333333] sm:text-lg">
              {detailProject.shortDescription}
            </p>
          </header>

          <div className="grid grid-cols-2 gap-6 border-y-2 border-[#0D0E12] bg-white p-6 sm:grid-cols-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#666666] uppercase">ROLE</p>
              <p className="mt-1 text-sm font-semibold">{detailProject.role ?? "Developer"}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#666666] uppercase">CLIENT</p>
              <p className="mt-1 text-sm font-semibold">{detailProject.client ?? detailProject.domain}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#666666] uppercase">SERVICES</p>
              <p className="mt-1 text-sm font-semibold">{detailProject.services ?? detailProject.technologies.slice(0, 3).join(" · ")}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#666666] uppercase">YEAR</p>
              <p className="mt-1 text-sm font-semibold">{detailProject.year}</p>
            </div>
          </div>

          {!detailProject.privateNote && (
            <button
              type="button"
              onClick={() => setLightboxImage(detailProject.previewImage)}
              className="group relative block w-full cursor-zoom-in overflow-hidden border-2 border-[#0D0E12] bg-[#0D0E12] text-left shadow-[8px_8px_0_#0D0E12]"
            >
              <img
                src={detailProject.previewImage}
                alt={detailProject.title}
                className="aspect-[16/9] max-h-[540px] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute right-4 bottom-4 bg-white px-3 py-1.5 font-mono text-[11px] font-bold text-[#0D0E12] uppercase">
                Expand Keyframe ↗
              </span>
            </button>
          )}

          <div className="grid gap-8 md:grid-cols-2">
            <div className="border-2 border-[#0D0E12] bg-white p-7">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#E63946] uppercase">01 // THE CHALLENGE</p>
              <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em]">What Needed Fixing</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#333333]">{detailProject.problem}</p>
            </div>
            <div className="border-2 border-[#0D0E12] bg-white p-7">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#0D0E12] uppercase">02 // THE ARCHITECTURE</p>
              <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em]">How It Was Built</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#333333]">{detailProject.solution}</p>
            </div>
          </div>

          {(detailProject.resumeHighlights?.length || detailProject.privateNote) && (
            <div className="border-2 border-[#0D0E12] bg-white p-7 shadow-[6px_6px_0_#0D0E12]">
              <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D92D43] uppercase">
                03 // RESUME HIGHLIGHTS
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em]">Documented Outcomes &amp; Scope</h2>
              {detailProject.resumeHighlights && detailProject.resumeHighlights.length > 0 && (
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#222222]">
                  {detailProject.resumeHighlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 bg-[#D92D43]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
              {detailProject.privateNote && (
                <p className="mt-5 border-t border-[#0D0E12]/15 pt-4 font-mono text-[11px] font-bold tracking-[0.06em] text-[#55565E] uppercase">
                  {detailProject.privateNote}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#0D0E12]/15 pt-8">
            <div className="flex flex-wrap gap-3">
              {detailProject.liveDemoUrl && (
                <a
                  href={detailProject.liveDemoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-[#0D0E12] bg-[#0D0E12] px-5 py-3 text-xs font-bold tracking-[0.14em] text-white uppercase shadow-[4px_4px_0_#E63946] transition hover:-translate-y-0.5"
                >
                  <ExternalLink className="h-4 w-4 text-[#E63946]" />
                  <span>Open Live App</span>
                </a>
              )}
              {detailProject.githubUrl && (
                <a
                  href={detailProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-[#0D0E12] bg-white px-5 py-3 text-xs font-bold tracking-[0.14em] text-[#0D0E12] uppercase shadow-[4px_4px_0_#0D0E12] transition hover:-translate-y-0.5"
                >
                  <Github className="h-4 w-4" />
                  <span>Inspect GitHub Repo</span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(nextProject.id)}
              className="inline-flex cursor-pointer items-center gap-3 bg-[#DCE4CC] px-6 py-3.5 text-sm font-semibold text-[#0D0E12] transition hover:brightness-95"
            >
              <span>Next Project → {nextProject.title}</span>
            </button>
          </div>
        </div>

        {lightboxImage && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close preview"
              className="absolute top-6 right-6 cursor-pointer bg-white p-2 text-[#0D0E12]"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={lightboxImage} alt="Expanded keyframe" className="max-h-[85vh] max-w-5xl object-contain" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="manga-paper-bg w-full text-[#0D0E12]"
      style={{ fontFamily: "var(--font-zen), var(--font-manrope), system-ui, sans-serif" }}
    >
      {/* =====================================================================
          0. CLEAN NON-OVERLAPPING MOBILE & TABLET SHOWCASE (< 1024px)
      ===================================================================== */}
      <div className="relative px-4 pt-5 pb-16 sm:px-8 lg:hidden">
        <div className="flex items-end justify-between gap-4 border-b-[3px] border-[#0D0E12] pb-3">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D92D43] uppercase">
              SELECTED PROJECTS · 0{orderedProjects.length}
            </p>
            <h1 className="font-anton mt-1 text-4xl leading-none text-[#0D0E12] uppercase">
              Work
            </h1>
          </div>
          <button
            type="button"
            onClick={handleMix}
            className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#0D0E12] bg-[#DCE4CC] px-3.5 py-2 font-mono text-[11px] font-bold uppercase shadow-[3px_3px_0_#0D0E12]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Mix</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {orderedProjects.map((proj) => (
            <article key={proj.id} className="manga-panel flex flex-col justify-between bg-white p-4">
              <div>
                {!proj.privateNote && (
                  <button
                    type="button"
                    onClick={() => {
                      import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playPaperFlip());
                      openProjectDirect(proj);
                    }}
                    className="block w-full cursor-pointer overflow-hidden border-2 border-[#0D0E12]"
                  >
                    <img
                      src={proj.previewImage}
                      alt={proj.title}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </button>
                )}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-[#D92D43] uppercase">
                    {proj.num} · {proj.year}
                  </span>
                  <span className="border border-[#0D0E12]/30 bg-[#FAF8F4] px-2 py-0.5 font-mono text-[9px] font-bold uppercase">
                    {proj.privateNote ? "Private Case Study" : "Live"}
                  </span>
                </div>
                <h2 className="font-anton mt-1.5 text-2xl text-[#0D0E12] uppercase">{proj.title}</h2>
                <p className="mt-1.5 text-[13px] leading-relaxed font-medium text-[#222222]">
                  {proj.shortDescription}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#0D0E12]/15 pt-3">
                {proj.liveDemoUrl && (
                  <a
                    href={proj.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border border-[#0D0E12] bg-[#DCE4CC] px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>Live Site ↗</span>
                  </a>
                )}
                {proj.githubUrl && (
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border border-[#0D0E12] bg-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
                  >
                    <Github className="h-3 w-3" />
                    <span>GitHub ↗</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playImpact());
                    setSelectedId(proj.id);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 border border-[#0D0E12] bg-[#0D0E12] px-3 py-1.5 font-mono text-[10px] font-bold text-white uppercase"
                >
                  <span>{proj.privateNote ? "Resume Summary →" : "Details →"}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* =====================================================================
          1. DESKTOP PINNED SCROLL-DRIVEN SHOWCASE (600vh track -> >= 1024px)
      ===================================================================== */}
      <div
        ref={pinTrackRef}
        style={{ height: `${orderedProjects.length * 62}vh` }}
        className="relative hidden w-full lg:block"
      >
        <section className="sticky top-0 flex h-[calc(100vh-58px)] w-full flex-col justify-between overflow-hidden px-5 pt-4 pb-6 sm:px-9">
          <div aria-hidden="true" className="manga-speedlines pointer-events-none absolute inset-0 opacity-45" />
          {/* WebGL Curved Bend Plane Layer */}
          <div className="pointer-events-none absolute inset-0 z-10">
            <WorkBendCanvas
              projects={orderedProjects}
              progressRef={progressRef}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
            />
          </div>

          {/* Clickable Hotzone over Top-Left Stack (scrubs back 100vh) */}
          {!isMobile && (
            <button
              type="button"
              onClick={() => scrollToProjectStep(Math.max(0, Math.round(progressRef.current) - 1))}
              aria-label="Scroll to previous project"
              className="absolute top-4 left-[18%] z-30 h-[120px] w-[200px] cursor-pointer bg-transparent"
            />
          )}

          {/* Fixed Top-Right "WORK" Display + Manga SFX Badge (Never Moves) */}
          <div className="pointer-events-none relative z-20 flex items-center justify-end gap-4 pt-8 sm:pt-12">
            <span className="manga-sfx hidden -rotate-6 text-2xl sm:inline-block">BAN!</span>
            <div className="relative inline-flex items-center select-none">
              <span className="font-anton text-[clamp(3.8rem,6.8vw,5.6rem)] leading-none tracking-[0.01em] text-[#0D0E12] uppercase">
                WORK
              </span>
              <img
                src="./assets/character/toji-standing.webp"
                alt="Toji Warrior Character"
                className="pointer-events-auto absolute top-[-24px] left-[28%] h-[116px] w-auto object-contain drop-shadow-[5px_5px_0_#0D0E12] transition duration-200 hover:scale-108"
              />
            </div>
          </div>

          {/* Middle Scrubbed Info Row: Left Metadata, Center Click Hitbox & Title/Link, Right Description */}
          <div className="relative z-20 my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* LEFT METADATA COLUMN (Role, Client, Services, Year) */}
            <div
              style={{
                opacity: textState.opacity,
                transform: `translate3d(0, ${textState.translateY}px, 0)`,
              }}
              className="space-y-3.5 transition-none lg:col-span-3"
            >
              <div>
                <p className="text-[11px] font-medium text-[#777777]">Role</p>
                <p className="mt-0.5 text-[13.5px] font-semibold text-[#0D0E12]">
                  {activeProject.role ?? "Developer"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#777777]">Client</p>
                <p className="mt-0.5 max-w-[230px] text-[13.5px] leading-[1.38] font-semibold text-[#0D0E12]">
                  {activeProject.client ?? activeProject.domain}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#777777]">Services</p>
                <p className="mt-0.5 text-[13.5px] font-semibold text-[#0D0E12]">
                  {activeProject.services ?? activeProject.technologies.slice(0, 3).join(", ")}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#777777]">Year</p>
                <p className="mt-0.5 text-[13.5px] font-semibold text-[#0D0E12]">{activeProject.year}</p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {activeProject.liveDemoUrl && (
                  <a
                    href={activeProject.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#0D0E12] bg-[#DCE4CC] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#0D0E12] uppercase transition hover:bg-[#0D0E12] hover:text-white"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>Live Site ↗</span>
                  </a>
                )}
                {activeProject.githubUrl ? (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#0D0E12] bg-white px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#0D0E12] uppercase transition hover:bg-[#0D0E12] hover:text-white"
                  >
                    <Github className="h-3 w-3" />
                    <span>GitHub Repo ↗</span>
                  </a>
                ) : !activeProject.liveDemoUrl ? (
                  <button
                    type="button"
                    onClick={() => setSelectedId(activeProject.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[#0D0E12] bg-[#0D0E12] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-white uppercase transition hover:bg-[#D92D43]"
                  >
                    <span>Resume Summary →</span>
                  </button>
                ) : (
                  PROFILE.githubUrl && (
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#0D0E12] bg-white px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#0D0E12] uppercase transition hover:bg-[#0D0E12] hover:text-white"
                    >
                      <Github className="h-3 w-3" />
                      <span>GitHub Account ↗</span>
                    </a>
                  )
                )}
              </div>
            </div>

            {/* CENTER HITBOX + PROJECT TITLE + VIEW PROJECT LINK */}
            <div className="flex flex-col items-center lg:col-span-5">
              {/* Clicking goes directly to live link (or GitHub repo / account) */}
              <button
                type="button"
                onClick={() => openProjectDirect(activeProject)}
                aria-label={`Open ${activeProject.title}`}
                className="aspect-[16/10] w-full max-w-[440px] cursor-pointer bg-transparent"
              />

              <div
                style={{
                  opacity: textState.opacity,
                  transform: `translate3d(0, ${textState.translateY}px, 0)`,
                }}
                className="mt-3 flex w-full max-w-[440px] items-baseline justify-between gap-4"
              >
                <h2 className="text-[clamp(1.6rem,2.6vw,2.25rem)] leading-none font-normal tracking-[-0.02em] text-[#0D0E12] uppercase">
                  {activeProject.title}
                </h2>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => openProjectDirect(activeProject)}
                    className="cursor-pointer border-b border-[#0D0E12] pb-0.5 text-[13.5px] font-medium text-[#0D0E12] transition hover:border-[#E63946] hover:text-[#E63946]"
                  >
                    {activeProject.liveDemoUrl ? "Open live project ↗" : activeProject.githubUrl ? "Open GitHub ↗" : "Read case study →"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedId(activeProject.id)}
                    className="cursor-pointer font-mono text-[10px] font-semibold text-[#666666] uppercase hover:text-[#0D0E12]"
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT DESCRIPTION PARAGRAPH */}
            <div
              style={{
                opacity: textState.opacity,
                transform: `translate3d(0, ${textState.translateY}px, 0)`,
              }}
              className="flex justify-end lg:col-span-4"
            >
              <p className="max-w-[300px] text-right text-[13.5px] leading-[1.48] font-semibold text-[#111111]">
                {activeProject.shortDescription}
              </p>
            </div>
          </div>

          {/* Fixed Bottom Anchor Row: Huge "SELECTED" Left (Never Moves) + "Mix" + Scrub Indicator */}
          <div className="relative z-20 flex items-end justify-between gap-6">
            <h1 className="text-[clamp(3.2rem,7.2vw,6.4rem)] leading-[0.88] font-normal tracking-[-0.035em] text-[#0D0E12] uppercase select-none">
              SELECTED
            </h1>

            <div className="flex flex-col items-center gap-2 pb-1">
              <button
                type="button"
                onClick={handleMix}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#CBD7B8] bg-[#DCE4CC] px-5 py-2.5 text-[13px] font-semibold text-[#0D0E12] transition hover:-translate-y-0.5 hover:bg-[#0D0E12] hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Mix</span>
              </button>
              <div className="flex items-center gap-1.5">
                {orderedProjects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => scrollToProjectStep(idx)}
                    aria-label={`Jump to ${p.title}`}
                    className={`h-2 cursor-pointer transition-all ${
                      idx === textState.idx ? "w-6 bg-[#0D0E12]" : "w-2 bg-[#0D0E12]/25 hover:bg-[#E63946]"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[9px] tracking-[0.16em] text-[#777777] uppercase">
                SCROLL TO TRANSITION ({textState.idx + 1}/{orderedProjects.length})
              </span>
            </div>

            {/* Right Click Hitbox over Bottom-Right Upcoming Stack (advances +100vh) */}
            {!isMobile ? (
              <button
                type="button"
                onClick={() => scrollToProjectStep(Math.min(orderedProjects.length, Math.floor(progressRef.current) + 1))}
                aria-label="Scroll to next project"
                className="h-[115px] w-[220px] cursor-pointer bg-transparent"
              />
            ) : (
              <div className="w-8" />
            )}
          </div>
        </section>
      </div>

      <div aria-hidden="true" className="manga-halftone h-8 w-full border-y-[3px] border-[#0D0E12]" />
      <footer className="mx-3 mt-4 mb-4 border-[3px] border-[#0D0E12] bg-[#0D0E12] px-6 pt-12 pb-8 text-[#FAF8F4] shadow-[8px_8px_0_#D92D43] sm:mx-6 sm:mb-6 sm:px-14">
        <div className="flex flex-col justify-between gap-8 border-b border-white/15 pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-[12px] text-white/60">Next Door</p>
            <button
              type="button"
              onClick={() => triggerDoorTransition("studio", { fromMenu: true })}
              className="mt-2 inline-flex cursor-pointer items-center gap-3 text-[clamp(2rem,4vw,3.4rem)] font-normal tracking-[-0.03em] text-white transition hover:text-[#DCE4CC]"
            >
              <span>Step Into 3D Studio Skills →</span>
            </button>
          </div>
          <div className="sm:text-right">
            <a href={`mailto:${PROFILE.email}`} className="text-lg font-normal text-white hover:opacity-75">
              {PROFILE.email}
            </a>
            <p className="mt-1 text-xs text-white/55">{localClock}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-xs text-white/65">
          <button type="button" onClick={exitRoom} className="cursor-pointer hover:text-white">
            ← Return to 3D Manga Hallway
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("dv:scroll-room-top"))}
            className="cursor-pointer font-medium text-white hover:opacity-75"
          >
            Back to top ↑
          </button>
        </div>
      </footer>
    </div>
  );
}
