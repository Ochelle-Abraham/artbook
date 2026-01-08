import React, { useEffect, useMemo, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import "./flipbook.css";

const Page = React.forwardRef(function Page({ children, pageLabel }, ref) {
  return (
    <div className="page" ref={ref}>
      <div className="page-inner">
        {children}
        <div className="page-label">{pageLabel}</div>
      </div>
    </div>
  );
});

function chunkIntoPages(images, perPage = 3) {
  const pages = [];
  for (let i = 0; i < images.length; i += perPage) {
    pages.push(images.slice(i, i + perPage));
  }
  return pages;
}

function ScrapbookLayout({ imgs }) {
  // Up to 3 images.
  // Layout: 1 big (left) + 2 stacked (right)
  const [a, b, c] = imgs;

  return (
    <div className="scrap">
      {a && (
        <figure className="card card-a">
          <img src={a.src} alt={a.alt ?? "Artwork"} />
          {a.caption && <figcaption>{a.caption}</figcaption>}
        </figure>
      )}
      {b && (
        <figure className="card card-b">
          <img src={b.src} alt={b.alt ?? "Artwork"} />
          {b.caption && <figcaption>{b.caption}</figcaption>}
        </figure>
      )}
      {c && (
        <figure className="card card-c">
          <img src={c.src} alt={c.alt ?? "Artwork"} />
          {c.caption && <figcaption>{c.caption}</figcaption>}
        </figure>
      )}
    </div>
  );
}

export default function FlipBook() {
  // 1) Put your artwork here (or generate this list from filenames)
  const artwork = useMemo(
    () => [
      { src: "/art/01.jpg", caption: "Piece 01" },
      { src: "/art/02.jpg", caption: "Piece 02" },
      { src: "/art/03.jpg", caption: "Piece 03" },
      { src: "/art/04.jpg", caption: "Piece 04" },
      { src: "/art/05.jpg", caption: "Piece 05" },
      { src: "/art/06.jpg", caption: "Piece 06" },
    ],
    []
  );

  const pages = useMemo(() => chunkIntoPages(artwork, 3), [artwork]);

  // 2) Responsive sizing (ResizeObserver)
  const wrapRef = useRef(null);
  const [bookSize, setBookSize] = useState({ width: 900, height: 560 });

  useEffect(() => {
    if (!wrapRef.current) return;

    const el = wrapRef.current;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;

      // Keep a nice aspect ratio for pages.
      // Two-page spread uses width; height derived.
      // Clamp to avoid huge on large monitors.
      const width = Math.max(320, Math.min(1100, w));
      const height = Math.round(width * 0.62);

      setBookSize({ width, height });
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 3) Sound effect on flip (throttled)
  const flipAudioRef = useRef(null);
  const lastPlayRef = useRef(0);

  useEffect(() => {
    flipAudioRef.current = new Audio("/sfx/page-flip.mp3");
    flipAudioRef.current.volume = 0.35;
  }, []);

  function playFlip() {
    const now = Date.now();
    if (now - lastPlayRef.current < 120) return; // avoid spam on fast flips
    lastPlayRef.current = now;

    const a = flipAudioRef.current;
    if (!a) return;
    try {
      a.currentTime = 0;
      a.play();
    } catch {
      // Some browsers block autoplay until user interacts; first click/flip usually unlocks it.
    }
  }

  return (
    <div className="stage">
      <header className="topbar">
        <div className="brand">
          <div className="dot" />
          <div>
            <div className="title">My Art Scrapbook</div>
            <div className="sub">Flip through like a real book</div>
          </div>
        </div>
      </header>

      <div className="book-frame" ref={wrapRef}>
        <HTMLFlipBook
          width={Math.floor(bookSize.width / 2)}   // width per page
          height={bookSize.height}
          size="stretch"
          minWidth={280}
          maxWidth={650}
          minHeight={380}
          maxHeight={820}
          drawShadow={true}
          maxShadowOpacity={0.35}
          showCover={true}
          mobileScrollSupport={true}
          usePortrait={true} // IMPORTANT: switches to 1-page mode on small screens
          onFlip={playFlip}
          className="flipbook"
        >
          {/* Cover */}
          <Page pageLabel="Cover">
            <div className="cover">
              <h1>My Art Book</h1>
              <p>Tap / drag corners to flip</p>
              <p className="cover-note">Scrapbook pages (max 3 pieces per page)</p>
            </div>
          </Page>

          {/* Scrapbook pages */}
          {pages.map((imgs, idx) => (
            <Page key={idx} pageLabel={`${idx + 1}`}>
              <ScrapbookLayout imgs={imgs} />
            </Page>
          ))}

          {/* Back cover */}
          <Page pageLabel="End">
            <div className="cover">
              <h2>Thanks for reading</h2>
              <p>Drop your handle here</p>
            </div>
          </Page>
        </HTMLFlipBook>
      </div>

      <footer className="footer-hint">
        Desktop: two-page spread • Mobile: single-page portrait • Sound on flip
      </footer>
    </div>
  );
}
