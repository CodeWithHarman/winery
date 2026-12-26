"use client";

import { useEffect, useRef, useState } from "react";

export function ExperienceFilm({ load, play }: { load: boolean; play: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const preload = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "200px" });
    const playback = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    preload.observe(node);
    playback.observe(node);
    return () => { preload.disconnect(); playback.disconnect(); };
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (play && visible && load && near) void element.play().catch(() => {});
    else element.pause();
    return () => element.pause();
  }, [play, visible, load, near]);

  return (
    <div className="experience-image" ref={container} aria-hidden="true">
      {load && near && <video ref={video} className={ready ? "is-ready" : ""} src="/videos/vineyard.mp4" muted loop playsInline preload="metadata" onLoadedData={() => setReady(true)} onError={() => setReady(false)} />}
    </div>
  );
}
