"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Layers, MessageCircle, Ruler } from "lucide-react";
import "./BespokeCraftShowcase.css";

const TIMBER_OPTIONS = [
  {
    id: "teak",
    name: "Nepali Teak (Saj)",
    swatch: "#8f5426",
    badge: "Most Popular",
    headline: "Rich golden-brown grain with natural termite immunity.",
    details:
      "Kiln-dried in our Chandrapur workshop to prevent seasonal warping. Ideal for luxury sofa frames, statement dining tables, and heirloom doors.",
    highlights: ["10-Year Structural Warranty", "High Natural Oil Content", "Moisture & Termite Resistant"],
    bestFor: "Sofa Sets, Dining Tables & Main Doors",
  },
  {
    id: "sisau",
    name: "Sheesham (Sisau)",
    swatch: "#5a321a",
    badge: "Heirloom Choice",
    headline: "Deep walnut-toned hardwood prized for carving & strength.",
    details:
      "Dense, heavy-duty timber finished with multi-layer polyurethane polish for effortless daily cleaning and decades of family use.",
    highlights: ["Scratch-Proof PU Polish", "Heavy Load-Bearing Strength", "Hand-Carved Detailing"],
    bestFor: "King Beds, Wardrobes & Study Desks",
  },
  {
    id: "sal",
    name: "Seasoned Sal Wood",
    swatch: "#a8703b",
    badge: "Maximum Durability",
    headline: "Rock-solid structural timber engineered for lifetime frames.",
    details:
      "Renowned across Nepal for unmatched density and strength. Built for hydraulic storage beds, heavy wardrobes, and outdoor patio frames.",
    highlights: ["Steam-Kiln Seasoned", "Zero Sagging Over Time", "Weather-Resilient Core"],
    bestFor: "Hydraulic Beds, Frames & Outdoor Swings",
  },
];

const CRAFT_STEPS = [
  {
    num: "01",
    Icon: Ruler,
    title: "Share Your Room Dimensions",
    desc: "Send your floor plan or photos on WhatsApp for tailored sizing.",
  },
  {
    num: "02",
    Icon: Layers,
    title: "Pick Wood, Polish & Fabric",
    desc: "Choose from Teak, Sisau, Sal, and 30+ stain-resistant upholstery shades.",
  },
  {
    num: "03",
    Icon: Compass,
    title: "Built, Delivered & Installed",
    desc: "Handcrafted in Rautahat and assembled free inside your home.",
  },
];

export default function BespokeCraftShowcase() {
  const [selectedId, setSelectedId] = useState("teak");
  const activeTimber = TIMBER_OPTIONS.find((t) => t.id === selectedId) || TIMBER_OPTIONS[0];

  return (
    <section className="craft-section" aria-label="Custom Craftsmanship & Timber Guide">
      <div className="craft-container">
        <div className="craft-grid">
          {/* Left Panel: Interactive Timber Selector */}
          <div className="craft-timber-card">
            <span className="craft-eyebrow">Custom Atelier</span>
            <h2 className="craft-title">Built Around Your Home &amp; Timber Choice</h2>
            <p className="craft-lead">
              Every home has its own proportions. Select a hardwood below to see how our master
              craftsmen tailor each piece to last generations.
            </p>

            {/* Timber Swatch Tabs */}
            <div className="craft-swatches" role="tablist" aria-label="Timber options">
              {TIMBER_OPTIONS.map((timber) => {
                const isActive = timber.id === selectedId;
                return (
                  <button
                    key={timber.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`craft-swatch-btn ${isActive ? "active" : ""}`}
                    onClick={() => setSelectedId(timber.id)}
                  >
                    <span
                      className="craft-swatch-dot"
                      style={{ backgroundColor: timber.swatch }}
                    />
                    <span>{timber.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Timber Details */}
            <div className="craft-timber-detail">
              <div className="craft-timber-detail__top">
                <span className="craft-timber-badge">{activeTimber.badge}</span>
                <span className="craft-timber-best">Best for: {activeTimber.bestFor}</span>
              </div>
              <h3>{activeTimber.headline}</h3>
              <p>{activeTimber.details}</p>

              <ul className="craft-timber-checks">
                {activeTimber.highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="craft-actions">
              <Link href="/order-request" className="craft-btn craft-btn--primary">
                Request Custom Order <ArrowRight size={15} />
              </Link>
              <a
                href="https://wa.me/9779845427041?text=Hi%20Sindureghari%20Furniture,%20I%20would%20like%20to%20discuss%20custom%20furniture."
                target="_blank"
                rel="noopener noreferrer"
                className="craft-btn craft-btn--ghost"
              >
                <MessageCircle size={15} /> Consult on WhatsApp
              </a>
            </div>
          </div>

          {/* Right Panel: Visual + 3-Step Craft Process */}
          <div className="craft-process-col">
            <div className="craft-visual-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=1000"
                alt="Handcrafted solid wood furniture interior by Sindureghari"
                loading="lazy"
                decoding="async"
              />
              <div className="craft-visual-caption">
                <strong>Chandrapur Workshop · Est. 2010</strong>
                <span>Direct factory pricing with zero middlemen</span>
              </div>
            </div>

            <div className="craft-steps-list">
              {CRAFT_STEPS.map((step) => {
                const Icon = step.Icon;
                return (
                  <div key={step.num} className="craft-step-item">
                    <div className="craft-step-icon">
                      <Icon size={18} />
                    </div>
                    <div className="craft-step-text">
                      <span className="craft-step-num">Step {step.num}</span>
                      <h4>{step.title}</h4>
                      <p>{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
