"use client";

import React, { useCallback, useEffect, useRef } from "react";

interface SilentAutoplayVideoProps {
  src: string;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
  loop?: boolean;
  isActive?: boolean;
  restartOnActive?: boolean;
  onEnded?: (e: React.SyntheticEvent<HTMLVideoElement>) => void;
}

/**
 * Renders a silent, inline autoplay video that suppresses native mobile play
 * prompts/overlays and retries playback on readiness, visibility, and first gesture.
 */
export const SilentAutoplayVideo: React.FC<SilentAutoplayVideoProps> = ({
  src,
  ariaLabel,
  className = "",
  style,
  loop = false,
  isActive = true,
  restartOnActive = false,
  onEnded,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const enforceSilentAttributes = useCallback((el: HTMLVideoElement | null) => {
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.volume = 0;
    el.playsInline = true;
    el.controls = false;
    el.setAttribute("muted", "");
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "");
    el.setAttribute("x5-playsinline", "true");
    el.removeAttribute("controls");
  }, []);

  const attemptPlay = useCallback(() => {
    const el = videoRef.current;
    if (!el || !isActive) return;
    enforceSilentAttributes(el);
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }, [enforceSilentAttributes, isActive]);

  const setRef = useCallback(
    (el: HTMLVideoElement | null) => {
      videoRef.current = el;
      enforceSilentAttributes(el);
    },
    [enforceSilentAttributes]
  );

  // Trigger playback whenever slide becomes active or source changes
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    enforceSilentAttributes(el);

    if (!isActive) {
      el.pause();
      return;
    }

    if (restartOnActive) {
      try {
        el.currentTime = 0;
      } catch {
        // Ignore seek error before metadata loads
      }
    }
    attemptPlay();
  }, [src, isActive, restartOnActive, enforceSilentAttributes, attemptPlay]);

  // Retry playback when entering viewport, tab becomes visible, or user interacts
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !isActive) return;

    const handleResume = () => {
      if (videoRef.current && videoRef.current.paused) {
        attemptPlay();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            handleResume();
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(el);
    }

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        handleResume();
      }
    };

    window.addEventListener("touchstart", handleResume, { passive: true });
    window.addEventListener("pointerdown", handleResume, { passive: true });
    window.addEventListener("scroll", handleResume, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      observer?.disconnect();
      window.removeEventListener("touchstart", handleResume);
      window.removeEventListener("pointerdown", handleResume);
      window.removeEventListener("scroll", handleResume);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isActive, attemptPlay]);

  return (
    <video
      ref={setRef}
      src={src}
      autoPlay
      muted
      playsInline
      loop={loop}
      controls={false}
      disablePictureInPicture
      disableRemotePlayback
      preload="auto"
      data-silent-autoplay="true"
      aria-label={ariaLabel}
      onLoadedMetadata={attemptPlay}
      onLoadedData={attemptPlay}
      onCanPlay={attemptPlay}
      onEnded={onEnded}
      className={`pointer-events-none select-none ${className}`}
      style={style}
    />
  );
};
