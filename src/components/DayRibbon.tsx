import type { CSSProperties } from "react";
import styles from "@/app/page.module.css";
import { timeToMinutes } from "@/lib/calc";

interface DayRibbonProps {
  startTime: string;
  endTime: string;
  orientation?: "vertical" | "horizontal";
  tentative?: boolean;
  className?: string;
}

type RibbonStyle = CSSProperties & { "--from": string; "--to": string };

const DAY_MINUTES = 24 * 60;

/** A 0:00–24:00 track with the shift drawn on it, so a day's working hours read at a glance. */
export function DayRibbon({ startTime, endTime, orientation = "vertical", tentative = false, className = "" }: DayRibbonProps) {
  const start = Math.min(Math.max(timeToMinutes(startTime), 0), DAY_MINUTES);
  const end = Math.min(Math.max(timeToMinutes(endTime), start), DAY_MINUTES);
  const style: RibbonStyle = {
    "--from": `${(start / DAY_MINUTES) * 100}%`,
    "--to": `${((DAY_MINUTES - end) / DAY_MINUTES) * 100}%`,
  };

  return (
    <span
      aria-hidden="true"
      className={`${styles.ribbon} ${orientation === "horizontal" ? styles.ribbonHorizontal : styles.ribbonVertical} ${tentative ? styles.ribbonTentative : ""} ${className}`}
      style={style}
    >
      <span className={styles.ribbonFill} />
    </span>
  );
}
