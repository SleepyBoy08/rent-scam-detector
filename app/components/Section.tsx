"use client";

import { FiChevronUp } from "react-icons/fi";
import React from "react";

interface SectionProps {
  title: string;
  sectionKey: string;
  isOpen: boolean;
  toggle: (key: string) => void;
  children: React.ReactNode;
}

export function Section({ title, sectionKey, isOpen, toggle, children }: SectionProps) {
  return (
    <div style={{ marginBottom: 24 }}>
      {/* HEADER */}
      <div
        className="section-label"
        onClick={() => toggle(sectionKey)}
        style={{
          display: "flex",
          justifyContent: "space-between",
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        {title}
        <span className = {`section-arrow ${isOpen ? "open" : ""}`}>
          <FiChevronUp />
        </span>
      </div>

      {/* BODY */}
      {isOpen && (
        <div style={{ marginTop: 8 }}>
          {children}
        </div>
      )}
    </div>
  );
};
