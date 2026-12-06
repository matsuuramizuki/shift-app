import { memo } from 'react';
import styles from "@/app/page.module.css";
import type { Shift } from "@/lib/store";
import { calculateShiftSalary } from "@/lib/calc";
import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { DayRibbon } from "./DayRibbon";

interface Props {
  shifts: Shift[];
  onSelect?: (date: Date) => void;
}

export const UpcomingShifts = memo(function UpcomingShifts({ shifts, onSelect }: Props) {
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const upcoming = shifts
    .filter(shift => shift.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
    .slice(0, 4)
    .map(shift => ({ ...shift, dateObj: parseISO(shift.date), ...calculateShiftSalary(shift) }));

  if (upcoming.length === 0) {
    return null;
  }

  return (
    <section className={styles.sectionContainer}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>次のシフト</h2>
      </div>
      <ol className={styles.upcomingList}>
        {upcoming.map(s => (
          <li key={s.date}>
            <button type="button" className={styles.upcomingItem} onClick={() => onSelect?.(s.dateObj)}>
              <span className={styles.upcomingArt}>
                <span className={styles.upcomingArtDay}>{format(s.dateObj, "M/d")}</span>
                <span className={styles.upcomingArtMonth}>{format(s.dateObj, "E曜", { locale: ja })}</span>
              </span>
              <span className={styles.upcomingInfo}>
                <span className={styles.upcomingTime}>
                  {s.startTime}–{s.endTime}
                  {s.isTentative && <span className={styles.tentativeBadge}>仮</span>}
                </span>
                <DayRibbon startTime={s.startTime} endTime={s.endTime} tentative={s.isTentative} orientation="horizontal" />
                {s.memo && <span className={styles.upcomingMemo}>{s.memo}</span>}
              </span>
              <span className={styles.upcomingItemRight}>
                <span className={styles.upcomingPay}>¥{s.salary.toLocaleString()}</span>
                <span className={styles.upcomingHoursPill}>{s.hours.toFixed(1)}時間</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
});
