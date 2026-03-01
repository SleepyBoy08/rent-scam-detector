import React from "react";
import { getFlagSeverity } from "./getFlagSeverity";

export const highlightMatches = (
  text: string,
  flags: { type: string; match: string }[] = []
  
  ):  React.ReactNode => {
    if (!flags.length) return "No red flags detected. Listing appears safe based on the analysis.";

    const escapeRegex = (str: string) =>
      str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // Build a map of match → severity
    const severityMap: Record<string, string> = {};
    flags.forEach(f => {
      severityMap[f.match.toLowerCase()] = getFlagSeverity(f.type);
    });

    const pattern = new RegExp(
      flags.map(f => escapeRegex(f.match)).join("|"),
      "gi"
    );

    const parts = text.split(pattern);
    const matches = [...text.matchAll(pattern)].map(m => m[0]);

    const result: React.ReactNode[] = [];

    parts.forEach((part, i) => {
      result.push(part);

        if (matches[i]) {
          const severity = severityMap[matches[i].toLowerCase()] ?? "low";
        
          const color =
            severity === "high"
              ? "bg-red-300 dark:bg-red-700"
              : severity === "medium"
              ? "bg-yellow-300 dark:bg-yellow-600"
              : "bg-blue-300 dark:bg-blue-700";
        
          result.push(
            <span
              key={`match-${i}`}
              id={`match-${i}`}
              className={`${color} text-black dark:text-white font-semibold px-1 rounded cursor-pointer`}
            >
              {matches[i]}
            </span>
          );
        }
    });

    return result;
  };