"use client";

import gsap from "gsap";
import { useEffect } from "react";
import { useIntroScrollStore } from "./stores";

export const ScrollHint = ({ loaded }: { loaded: boolean }) => {
  const scrollProgress = useIntroScrollStore((state) => state.scrollProgress);
  const showScrollHint = loaded && scrollProgress < 0.02;

  useEffect(() => {
    if (showScrollHint) {
      gsap.to(".mohit-scroll-hint", {
        opacity: 1,
        duration: 1.5,
        delay: 1.0,
      });
    } else {
      gsap.killTweensOf(".mohit-scroll-hint");
      gsap.to(".mohit-scroll-hint", {
        opacity: 0,
        duration: 0.4,
      });
    }
  }, [showScrollHint]);

  return (
    <div
      className="mohit-scroll-hint pointer-events-none fixed bottom-5 z-30 w-full"
      style={{ opacity: 0 }}
    >
      <div className="flex animate-pulse items-center justify-center gap-1.5">
        <img
          src="./icons/chevrons-up-down.svg"
          width={18}
          height={18}
          alt=""
          className="h-[18px] w-[18px]"
        />
        <span className="font-sans text-xs font-semibold tracking-[0.22em] text-white">
          SCROLL
        </span>
      </div>
    </div>
  );
};
