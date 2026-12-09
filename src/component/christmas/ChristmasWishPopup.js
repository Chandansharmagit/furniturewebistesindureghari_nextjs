"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./ChristmasWishPopup.css";

// Module-level flag: shows on every full page load/refresh, not on client-side navigation.
let shownThisLoad = false;

export default function ChristmasWishPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (shownThisLoad) return;
    // Flag is set inside the timer so React StrictMode's double-effect
    // (mount → cleanup → mount) can't cancel the popup.
    const t = setTimeout(() => {
      shownThisLoad = true;
      setOpen(true);
    }, 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const close = () => setOpen(false);

  return (
    <div className="xw-overlay" onClick={close} role="dialog" aria-modal="true" aria-label="Merry Christmas">
      <div className="xw-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="xw-close" onClick={close} aria-label="Close">
          ✕
        </button>

        <div
          className="xw-media"
          style={{ backgroundImage: "url(/images/christmas-hero.jpg)" }}
        >
          <div className="xw-media-shade" />
        </div>

        <div className="xw-body">
          <span className="xw-kicker">Season&apos;s Greetings</span>
          <h2 className="xw-title">
            Merry <em>Christmas</em>
          </h2>
          <p className="xw-sub">
            Wishing you and your family warmth, joy and a beautifully furnished home.
            From all of us at Sindureghari Furniture.
          </p>

          <div className="xw-offer">
            <span>Festive gift for you</span>
            <strong>Flat 5% OFF</strong>
            <code>XMAS5</code>
          </div>

          <div className="xw-actions">
            <Link href="/products" className="xw-btn xw-btn--red" onClick={close}>
              Shop the Collection
            </Link>
            <button type="button" className="xw-btn xw-btn--ghost" onClick={close}>
              Maybe later
            </button>
          </div>

          <p className="xw-sign">Happy New Year · Sindureghari Furniture</p>
        </div>
      </div>
    </div>
  );
}
