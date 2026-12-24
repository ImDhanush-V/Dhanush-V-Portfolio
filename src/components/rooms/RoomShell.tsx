"use client";

import { ArrowRight, Volume2, VolumeX } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { useStoryStore } from "@/src/animation/storyStore";
import { type RoomId, useItomScene } from "@/src/context/ItomSceneContext";
import { PROFILE } from "@/src/data/profile";
import { HALL_DOOR_META, ROOM_ORDER } from "../itom-anime/hallway/hallwayConfig";

gsap.registerPlugin(ScrollTrigger);

interface RoomShellProps {
  room: RoomId;
  children: React.ReactNode;
}

const ROOM_TITLES: Record<RoomId, string> = {
  gallery: `Projects — ${PROFILE.name}`,
  about: `Profile — ${PROFILE.name}`,
  studio: `Skills — ${PROFILE.name}`,
  contact: `Letter — ${PROFILE.name}`,
};

/**
 * Part 5 DOM Room Page Shell:
 * - Replaces in-canvas 3D rooms once a door transition completes (pausing Three.js loop in parent)
 * - Lenis smooth scroll + GSAP ScrollTrigger `[data-reveal]` reveals
 * - Room Header (DV wordmark, Sound, Menu, Back to hallway with double-letter roll hover + top progress bar)
 * - Room Footer (Next door ->, live Asia/Kolkata clock, status text, socials)
 */
export default function RoomShell({ room, children }: RoomShellProps) {
  const { exitRoom, teleportTo, triggerDoorTransition } = useItomScene();
  const reducedMotion = useStoryStore((s) => s.reducedMotion);
  const soundEnabled = useStoryStore((s) => s.soundEnabled);
  const toggleSound = useStoryStore((s) => s.toggleSound);
  const skyMood = useStoryStore((s) => s.skyMood);

  const handleSoundToggle = async () => {
    const next = !soundEnabled;
    toggleSound();
    const { ambientAudio } = await import("@/src/utils/ambientAudio");
    ambientAudio.setEnabled(next);
    if (next) ambientAudio.setMood(skyMood);
  };

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [clockText, setClockText] = useState("");

  const isLetter = room === "contact";
  const isProfile = room === "about" || room === "gallery" || room === "studio";
  const isAbout = false;
  const accent = isLetter ? "#F2A7BE" : "#0A0A0A";
  const nextRoomId = ROOM_ORDER[(ROOM_ORDER.indexOf(room) + 1) % ROOM_ORDER.length];
  const nextMeta = HALL_DOOR_META.find((d) => d.id === nextRoomId);

  // Sync document title
  useEffect(() => {
    document.title = ROOM_TITLES[room];
    return () => {
      document.title = `${PROFILE.name} — Interactive Anime Corridor`;
    };
  }, [room]);

  // Live Asia/Kolkata time
  useEffect(() => {
    const tick = () => {
      const ist = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      setClockText(`Bengaluru ${ist} IST`);
    };
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, []);

  // Lenis + GSAP ScrollTrigger scoped to this DOM room container
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    el.scrollTop = 0;

    if (reducedMotion) {
      const onNativeScroll = () => {
        const max = Math.max(1, el.scrollHeight - el.clientHeight);
        setScrollPct(Math.min(100, Math.round((el.scrollTop / max) * 100)));
      };
      const onScrollTop = () => {
        el.scrollTo({ top: 0 });
      };
      el.addEventListener("scroll", onNativeScroll, { passive: true });
      window.addEventListener("dv:scroll-room-top", onScrollTop);
      return () => {
        el.removeEventListener("scroll", onNativeScroll);
        window.removeEventListener("dv:scroll-room-top", onScrollTop);
      };
    }

    const lenis = new Lenis({
      wrapper: el,
      content: el.firstElementChild as HTMLElement,
      duration: 1.05,
      smoothWheel: true,
      gestureOrientation: "vertical",
    });

    const onScrollTop = () => {
      lenis.scrollTo(0, { duration: 1.1 });
    };
    window.addEventListener("dv:scroll-room-top", onScrollTop);

    ScrollTrigger.scrollerProxy(el, {
      scrollTop(value?: number) {
        if (arguments.length && typeof value === "number") {
          lenis.scrollTo(value, { immediate: true });
        }
        return el.scrollTop;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };
      },
    });

    const onLenisScroll = () => {
      ScrollTrigger.update();
      const max = Math.max(1, el.scrollHeight - el.clientHeight);
      setScrollPct(Math.min(100, Math.round((el.scrollTop / max) * 100)));
    };
    lenis.on("scroll", onLenisScroll);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      const revealEls = el.querySelectorAll<HTMLElement>("[data-reveal]");
      revealEls.forEach((node) => {
        gsap.fromTo(
          node,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: "power3.out",
            scrollTrigger: {
              trigger: node,
              scroller: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, el);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("dv:scroll-room-top", onScrollTop);
      ctx.revert();
      lenis.destroy();
      ScrollTrigger.clearScrollMemory();
    };
  }, [room, reducedMotion]);

  // Escape backs out to the hallway (unless handled earlier by modal/lightbox/detail via stopImmediatePropagation or defaultPrevented)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        exitRoom();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exitRoom]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-500 ${
        isLetter
          ? "bg-[#1A1326]/96 text-[#FAF8F4]"
          : isProfile
            ? "bg-[#FAF8F4] text-[#0D0E12]"
            : isAbout
              ? "col-lines bg-[#FAF8F4]/97 text-[#0D0E12]"
              : "bg-[#0E0F14]/94 text-[#EDE8DF]"
      }`}
    >
      {/* Subtle Ambient Animated Room Backdrop */}
      {!isAbout && !isProfile && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background: isLetter
              ? "radial-gradient(circle at 20% 20%, rgba(217,45,67,0.16), transparent 55%), radial-gradient(circle at 80% 80%, rgba(242,167,190,0.10), transparent 60%)"
              : "radial-gradient(circle at 85% 15%, rgba(217,45,67,0.12), transparent 50%), radial-gradient(circle at 12% 75%, rgba(27,33,64,0.45), transparent 60%)",
          }}
        />
      )}

      {/* Thin Room Scroll Progress Bar at very top */}
      <div className={`h-[2px] w-full ${isProfile ? "bg-[#0D0E12]/10" : isAbout ? "bg-[#202020]/10" : "bg-white/10"}`}>
        <div
          style={{ width: `${scrollPct}%`, backgroundColor: isProfile ? "#D92D43" : isAbout ? "#202020" : accent }}
          className="h-full transition-[width] duration-75"
        />
      </div>

      {/* Unified Room Header Across Every Section: Signature DV Logo (Left) + Center Brand + MENU Only (Right) */}
      <header
        className={`grid shrink-0 grid-cols-3 items-center px-5 py-3.5 backdrop-blur-md sm:px-9 ${
          isProfile ? "border-b border-[#0D0E12]/8 bg-[#FAF8F4]/95 text-[#0D0E12]" : "border-b border-white/10 bg-transparent text-[#FAF8F4]"
        }`}
      >
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => teleportTo("corridor")}
            aria-label="Return to Hallway"
            className="inline-flex cursor-pointer items-center bg-transparent p-0 transition-transform duration-200 hover:scale-105"
          >
            <img
              src="./images/dv-logo.svg"
              alt="DV Logo"
              className="h-8 w-auto object-contain sm:h-9"
            />
          </button>
        </div>

        <div className="flex items-center justify-center">
          <span
            className={`font-sans text-[14px] font-medium tracking-[-0.015em] ${
              isProfile ? "text-[#0A0A0A]" : "text-[#FFF1E6]"
            }`}
          >
            Dhanush V.
          </span>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleSoundToggle}
            aria-label={soundEnabled ? "Mute Sound Effects" : "Enable Anime Sound Effects"}
            title={soundEnabled ? "Sound On" : "Enable Anime SFX"}
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border transition ${
              soundEnabled
                ? "border-[#D92D43] bg-[#D92D43] text-white"
                : isProfile
                  ? "border-[#0D0E12]/25 text-[#0D0E12] hover:border-[#0D0E12]"
                  : "border-white/30 text-[#FFF1E6] hover:border-white"
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              import("@/src/utils/ambientAudio").then(({ ambientAudio }) => ambientAudio.playClick());
              window.dispatchEvent(new CustomEvent("dv:open-menu"));
            }}
            aria-label="Open Navigation Menu"
            className={`cursor-pointer font-sans text-[13px] font-semibold tracking-[0.08em] uppercase transition hover:opacity-65 ${
              isProfile ? "text-[#0A0A0A]" : "text-[#FFF1E6]"
            }`}
          >
            MENU
          </button>
        </div>
      </header>

      {/* Scrollable Lenis Container */}
      <div
        ref={wrapperRef}
        className="flex-1 overflow-x-hidden overflow-y-auto focus:outline-none"
        tabIndex={-1}
      >
        {isProfile ? (
          <div className="min-h-full w-full">
            <main>{children}</main>
          </div>
        ) : (
          <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col justify-between px-4 py-10 sm:px-10 sm:py-14">
            <main>{children}</main>

            {/* Room Footer (Part 5) */}
          <footer
            className={`mt-24 border-t pt-10 pb-8 ${
              isAbout ? "border-[#202020]/15" : "border-white/15"
            }`}
          >
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <p
                  className={`font-zen text-[11px] font-bold tracking-[0.22em] uppercase ${
                    isAbout ? "text-[#6f6d68]" : "text-[#8A94A6]"
                  }`}
                >
                  Still scrolling? Good sign.
                </p>
                {nextMeta && (
                  <button
                    type="button"
                    onClick={() => triggerDoorTransition(nextMeta.id, { fromMenu: true })}
                    className="group mt-3 inline-flex cursor-pointer items-center gap-3 text-left"
                  >
                    <span
                      className={`text-3xl tracking-[0.02em] transition sm:text-5xl ${
                        isAbout
                          ? "font-serif font-normal text-[#202020] group-hover:opacity-70"
                          : "font-anton uppercase group-hover:text-[#FF6A2B]"
                      }`}
                    >
                      Next door → {nextMeta.label}
                    </span>
                    <ArrowRight
                      style={{ color: accent }}
                      className="h-7 w-7 transition-transform group-hover:translate-x-2"
                    />
                  </button>
                )}
              </div>

              <div
                className={`flex flex-wrap items-center gap-x-6 gap-y-2 font-zen text-xs font-bold ${
                  isAbout ? "text-[#6f6d68]" : "text-[#8A94A6]"
                }`}
              >
                <span className={`inline-flex items-center gap-2 ${isAbout ? "text-[#202020]" : "text-[#EDE8DF]"}`}>
                  <span style={{ backgroundColor: accent }} className="h-2 w-2 rounded-full" />
                  {PROFILE.availability ?? "Open for new projects"}
                </span>
                <span>{clockText}</span>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className={`kinetic-link ${isAbout ? "text-[#202020]" : "text-[#EDE8DF]"}`}
                  data-text="Email"
                >
                  <span>Email</span>
                </a>
                {PROFILE.githubUrl && (
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`kinetic-link ${isAbout ? "text-[#202020]" : "text-[#EDE8DF]"}`}
                    data-text="GitHub"
                  >
                    <span>GitHub</span>
                  </a>
                )}
                {PROFILE.linkedinUrl && (
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`kinetic-link ${isAbout ? "text-[#202020]" : "text-[#EDE8DF]"}`}
                    data-text="LinkedIn"
                  >
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>
          </footer>
          </div>
        )}
      </div>
    </div>
  );
}
