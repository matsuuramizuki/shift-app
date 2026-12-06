import { memo, useMemo } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek, subMonths } from "date-fns";
import styles from "@/app/page.module.css";
import type { Shift, Settings } from "@/lib/store";
import { calculateShiftSalary } from "@/lib/calc";
import { DayRibbon } from "./DayRibbon";

interface CalendarProps {
  currentDate: Date;
  shifts: Shift[];
  settings: Settings;
  onDateClick: (date: Date) => void;
}

const weekDays = ["日", "月", "火", "水", "木", "金", "土"];

/** Fits a payday total into a narrow cell: ¥8,400 stays as is, ¥70,150 becomes ¥7.0万. */
function formatCompactYen(value: number) {
  if (value < 10000) return `¥${value.toLocaleString()}`;
  return `¥${(Math.floor(value / 1000) / 10).toFixed(1)}万`;
}

export const Calendar = memo(function Calendar({ currentDate, shifts, settings, onDateClick }: CalendarProps) {
  const { monthStart, days, shiftsByDate, actualPayday, prevMonthSalary } = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const days = eachDayOfInterval({ start: startOfWeek(monthStart), end: endOfWeek(monthEnd) });
    const shiftsByDate = new Map(shifts.map(shift => [shift.date, shift]));
    let actualPayday: Date | null = null;
    let prevMonthSalary = 0;

    if (settings.payday) {
      const payDayNum = Math.min(settings.payday, monthEnd.getDate());
      actualPayday = new Date(currentDate.getFullYear(), currentDate.getMonth(), payDayNum);
      const dayOfWeek = actualPayday.getDay();

      if (dayOfWeek === 6) actualPayday.setDate(actualPayday.getDate() - 1);
      if (dayOfWeek === 0) actualPayday.setDate(actualPayday.getDate() - 2);

      const prevMonthStr = format(subMonths(currentDate, 1), "yyyy-MM");
      for (const shift of shifts) {
        if (!shift.date.startsWith(prevMonthStr)) continue;
        prevMonthSalary += calculateShiftSalary(shift).salary;
      }
    }

    return { monthStart, days, shiftsByDate, actualPayday, prevMonthSalary };
  }, [currentDate, settings.payday, shifts]);

  const today = new Date();

  return (
    <div className={styles.calendarContainer}>
      <div className={styles.grid}>
        {weekDays.map((d, idx) => (
          <div
            key={d}
            className={`${styles.dayLabel} ${idx === 0 ? styles.dayLabelSun : idx === 6 ? styles.dayLabelSat : ""}`}
          >
            {d}
          </div>
        ))}
      </div>

      <div key={format(monthStart, "yyyy-MM")} className={`${styles.grid} ${styles.gridDays}`}>
        {days.map(day => {
          const formattedDate = format(day, "yyyy-MM-dd");
          const shift = shiftsByDate.get(formattedDate);
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isToday = isSameDay(day, today);
          const dayOfWeek = day.getDay();

          if (!isCurrentMonth) {
            return (
              <div
                key={day.toISOString()}
                aria-hidden="true"
                className={`${styles.dayCell} ${styles.empty}`}
              />
            );
          }

          const isPayday = actualPayday !== null && isSameDay(day, actualPayday);
          const label = [
            format(day, "M月d日"),
            shift ? `${shift.startTime}から${shift.endTime}${shift.isTentative ? "（仮）" : ""}` : "シフトなし",
            isPayday ? `給与日 ${prevMonthSalary.toLocaleString()}円` : "",
          ].filter(Boolean).join("、");

          return (
            <button
              type="button"
              key={day.toISOString()}
              onClick={() => onDateClick(day)}
              aria-label={label}
              className={`${styles.dayCell} ${isToday ? styles.today : ""} ${shift ? styles.hasShift : ""} ${shift?.isTentative ? styles.tentativeShift : ""} ${isPayday ? styles.paydayCell : ""} ${dayOfWeek === 0 ? styles.sunCell : dayOfWeek === 6 ? styles.satCell : ""}`}
            >
              <span className={styles.dayNumber}>{format(day, "d")}</span>
              {shift && (
                <>
                  <DayRibbon startTime={shift.startTime} endTime={shift.endTime} tentative={shift.isTentative} className={styles.cellRibbon} />
                  <span className={styles.shiftIndicator}>
                    <span className={styles.shiftTimeText}>{shift.startTime}</span>
                    <span className={styles.shiftTimeText}>{shift.endTime}</span>
                  </span>
                  {shift.isTentative && <span className={styles.tentativeDot}>仮</span>}
                </>
              )}
              {isPayday && (
                <span className={styles.paydayIndicator}>
                  {formatCompactYen(prevMonthSalary)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
});
