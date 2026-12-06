import { memo, useMemo } from 'react';
import type { CSSProperties } from 'react';
import styles from "@/app/page.module.css";
import type { Shift } from "@/lib/store";
import { calculateShiftSalary } from "@/lib/calc";
import { format } from 'date-fns';

interface SummaryProps {
  currentDate: Date;
  shifts: Shift[];
}

type MeterStyle = CSSProperties & { "--earned": string };

const yen = (value: number) => `¥${value.toLocaleString()}`;

/** This month's pay so far against the month-end projection, as one sentence and one bar. */
export const SummaryCards = memo(function SummaryCards({ currentDate, shifts }: SummaryProps) {
  const { totalHours, totalSalary, monthEndHours, monthEndEstimate } = useMemo(() => {
    const monthPrefix = format(currentDate, "yyyy-MM");
    const todayStr = format(new Date(), "yyyy-MM-dd");
    let totalHours = 0;
    let totalSalary = 0;
    let monthEndHours = 0;
    let monthEndEstimate = 0;

    for (const shift of shifts) {
      if (!shift.date.startsWith(monthPrefix)) continue;

      const { hours, salary } = calculateShiftSalary(shift);

      if (shift.date <= todayStr) {
        totalHours += hours;
        totalSalary += salary;
      }

      if (!shift.isTentative) {
        monthEndHours += hours;
        monthEndEstimate += salary;
      }
    }

    return { totalHours, totalSalary, monthEndHours, monthEndEstimate };
  }, [currentDate, shifts]);

  const target = Math.max(monthEndEstimate, totalSalary);
  const ratio = target > 0 ? totalSalary / target : 0;
  const meterStyle: MeterStyle = { "--earned": `${Math.round(ratio * 1000) / 10}%` };
  const isEmpty = target === 0;
  const isComplete = !isEmpty && totalSalary >= monthEndEstimate;

  return (
    <section className={styles.payMeter} aria-label={`${format(currentDate, "M月")}の給与`}>
      <div className={styles.payFigures}>
        <div className={styles.payEarned}>
          <span className={styles.payAmount}>{yen(totalSalary)}</span>
          <span className={styles.payCaption}>
            {isEmpty ? "まだ勤務がありません" : `${totalHours.toFixed(1)}時間ぶん`}
          </span>
        </div>
        {!isEmpty && !isComplete && (
          <div className={styles.payProjected}>
            <span className={styles.payProjectedAmount}>{yen(monthEndEstimate)}</span>
            <span className={styles.payCaption}>月末見込み {monthEndHours.toFixed(1)}時間</span>
          </div>
        )}
      </div>
      <div
        className={styles.payBar}
        style={meterStyle}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={totalSalary}
        aria-label="月末見込みに対する現在の給与"
      >
        <span className={styles.payBarFill} />
      </div>
      {isEmpty && <p className={styles.payHint}>カレンダーの日付をタップすると、シフトを追加できます。</p>}
    </section>
  );
});
