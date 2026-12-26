"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

type Props = {
  finaleRef: RefObject<HTMLDivElement | null>;
  active: boolean;
  load: boolean;
  play: boolean;
};

function FinalePlayback({ play }: { play: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [finished, setFinished] = useState(false);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !play || finished) {
      video?.pause();
      return;
    }
    let cancelled = false;
    video.play().then(() => {
      if (!cancelled) setBlocked(false);
    }).catch(() => {
      if (!cancelled) setBlocked(true);
    });
    return () => {
      cancelled = true;
      video.pause();
    };
  }, [play, finished]);

  const resume = () => {
    videoRef.current?.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
  };

  return (
    <>
      <video
        ref={videoRef}
        className="finale-video"
        src="/videos/pour.mp4"
        poster="/images/glass.jpg"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        onEnded={() => setFinished(true)}
        onError={() => setFailed(true)}
      />
      {failed && <p className="finale-status" role="status">The temporary pour could not be loaded. A still image is shown instead.</p>}
      {blocked && !failed && play && <button className="finale-status media-retry" type="button" onClick={resume}>Play the final pour</button>}
    </>
  );
}

export function WineFinale({ finaleRef, active, load, play }: Props) {
  return (
    <footer id="finale" className="finale" aria-label="The final pour">
      <div ref={finaleRef} className="finale-stage">
        <div className="finale-poster" aria-hidden="true" />
        {active && load && <FinalePlayback play={play} />}
        <div className="finale-shade" aria-hidden="true" />
        <div className="finale-copy">
          <p className="eyebrow"><span className="small-rule" /> 09 / THE FINAL DROP</p>
          <h2>The story is<br /><em>still unfolding.</em></h2>
          <p>A moment to savour.</p>
          <span className="finale-disclaimer">Temporary stock footage. The grape-and-splash finale is yet to be produced.</span>
        </div>
        <div className="finale-links">
          <a href="#shop">Explore the collection <span aria-hidden="true">↗</span></a>
          <a href="#beginning">Return to the beginning ↑</a>
        </div>
        <div className="finale-foot">
          <span>FROM VINE TO GLASS <i> / </i> AN EXPERIENCE IN PROGRESS</span>
          <a href="#accessibility">Accessibility</a>
          <span>Privacy &amp; legal information coming soon</span>
        </div>
      </div>
      <div id="accessibility" className="accessibility-note">
        <h2>Accessibility</h2>
        <p>Pause motion or use less data with the controls at the top of the page. Reduced-motion settings are respected. This prototype uses illustrative footage and fictional collection concepts; no wines or visits are available to purchase or book.</p>
        <a href="#beginning">Return to the beginning ↑</a>
      </div>
    </footer>
  );
}
