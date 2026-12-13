"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Gift, ShieldCheck, Sparkles, Truck } from "lucide-react";
import "./ChristmasRoomBundles.css";

const WINTER_SUITES = [
  {
    id: "winter-living",
    tag: "Living Room Suite",
    title: "Emerald Velvet & Teak 3+1+1 Set",
    subtitle: "Includes solid teak coffee table & 2 accent cushions",
    price: "Rs. 1,47,250",
    oldPrice: "Rs. 1,55,000",
    save: "Save Rs. 7,750",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=900",
    href: "/category/sofa-section",
  },
  {
    id: "winter-dining",
    tag: "Holiday Hosting",
    title: "6-Seater Royal Sisau Dining Set",
    subtitle: "Heat & spill-resistant PU polish with cushioned chairs",
    price: "Rs. 1,18,750",
    oldPrice: "Rs. 1,25,000",
    save: "Save Rs. 6,250",
    image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&q=80&w=900",
    href: "/category/dining-room",
  },
  {
    id: "winter-bedroom",
    tag: "Master Sanctuary",
    title: "King Hydraulic Bed & Wardrobe Duo",
    subtitle: "Kiln-dried hardwood frame with silent gas-lift storage",
    price: "Rs. 1,75,750",
    oldPrice: "Rs. 1,85,000",
    save: "Save Rs. 9,250",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=900",
    href: "/category/modern-beds",
  },
];

export default function ChristmasRoomBundles() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("XMAS5");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="xmas-bundles-section" aria-label="Christmas & Winter Hosting Suites">
      <div className="xmas-bundles-container">
        {/* Top Banner Strip */}
        <div className="xmas-bundles-banner">
          <div className="xmas-bundles-banner__copy">
            <span className="xmas-bundles-kicker">
              <Gift size={14} /> Christmas &amp; New Year Edition
            </span>
            <h2 className="xmas-bundles-title">Winter Hosting Room Suites</h2>
            <p className="xmas-bundles-sub">
              Curated solid-wood sets ready for festive family gatherings—enjoy an extra{" "}
              <strong>5% OFF</strong> across every suite.
            </p>
          </div>

          <div className="xmas-bundles-coupon">
            <div className="xmas-bundles-coupon__meta">
              <span>Christmas Voucher</span>
              <strong>XMAS5</strong>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className={`xmas-bundles-copy-btn ${copied ? "copied" : ""}`}
              aria-label="Copy XMAS5 coupon code"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Copy Code"}</span>
            </button>
          </div>
        </div>

        {/* 3 Luxury Suite Cards */}
        <div className="xmas-suites-grid">
          {WINTER_SUITES.map((suite) => (
            <Link key={suite.id} href={suite.href} className="xmas-suite-card">
              <div className="xmas-suite-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={suite.image}
                  alt={suite.title}
                  loading="lazy"
                  decoding="async"
                />
                <span className="xmas-suite-tag">{suite.tag}</span>
                <span className="xmas-suite-save">{suite.save}</span>
              </div>

              <div className="xmas-suite-body">
                <h3>{suite.title}</h3>
                <p>{suite.subtitle}</p>

                <div className="xmas-suite-footer">
                  <div className="xmas-suite-price">
                    <strong>{suite.price}</strong>
                    <s>{suite.oldPrice}</s>
                  </div>
                  <span className="xmas-suite-cta">
                    Explore <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Compact Assurance Row */}
        <div className="xmas-bundles-perks">
          <span><Truck size={15} /> Free Home Delivery &amp; Setup</span>
          <span><ShieldCheck size={15} /> 10-Year Solid Wood Warranty</span>
          <span><Sparkles size={15} /> Custom Polish &amp; Fabric Shades</span>
        </div>
      </div>
    </section>
  );
}
