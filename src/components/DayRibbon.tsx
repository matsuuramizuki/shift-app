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

/** The ribbon spans the shop's opening hours, 9:00–22:00. */
export const RIBBON_START_HOUR = 9;
export const RIBBON_END_HOUR = 22;
const OPEN = RIBBON_START_HOUR * 60;
const CLOSE = RIBBON_END_HOUR * 60;
const SPAN = CLOSE - OPEN;

/** Where an hour falls on the ribbon, as a percentage from its start. */
export function ribbonPosition(hour: number) {
  return ((hour * 60 - OPEN) / SPAN) * 100;
}

/** A 9:00–22:00 track with the shift drawn on it, so a day's working hours read at a glance. */
export function DayRibbon({ startTime, endTime, orientation = "vertical", tentative = false, className = "" }: DayRibbonProps) {
  // Times outside opening hours are pinned to the ribbon's ends.
  const start = Math.min(Math.max(timeToMinutes(startTime), OPEN), CLOSE);
  const end = Math.min(Math.max(timeToMinutes(endTime), start), CLOSE);
  const style: RibbonStyle = {
    "--from": `${((start - OPEN) / SPAN) * 100}%`,
    "--to": `${((CLOSE - end) / SPAN) * 100}%`,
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
