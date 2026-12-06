import { useState } from "react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import styles from "@/app/page.module.css";
import type { Shift, Settings } from "@/lib/store";
import { calculateSalary } from "@/lib/calc";
import { BottomSheet } from "./BottomSheet";
import { DayRibbon, ribbonPosition } from "./DayRibbon";

const SCALE_HOURS = [9, 12, 15, 18, 22];

interface ShiftModalProps {
  date: Date | null;
  shift: Shift | undefined;
  settings: Settings;
  onClose: () => void;
  onSave: (shift: Shift) => Promise<void> | void;
  onDelete: (date: string) => Promise<void> | void;
}

export function ShiftModal({ date, shift, settings, onClose, onSave, onDelete }: ShiftModalProps) {
  const [startTime, setStartTime] = useState(() => shift?.startTime ?? "09:00");
  const [endTime, setEndTime] = useState(() => shift?.endTime ?? "18:00");
  const [breakMins, setBreakMins] = useState(() => (shift?.breakMinutes ?? 0).toString());
  const [deduction, setDeduction] = useState(() => (shift?.deduction ?? 0).toString());
  const [allowance, setAllowance] = useState(() => (shift?.allowance ?? 0).toString());
  const [hourlyWage, setHourlyWage] = useState(() => (shift?.hourlyWage ?? settings.defaultHourlyWage).toString());
  const [memo, setMemo] = useState(() => shift?.memo ?? "");
  const [isTentative, setIsTentative] = useState(() => shift?.isTentative ?? false);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!date) return null;

  const dateStr = format(date, "yyyy-MM-dd");
  const preview = calculateSalary(
    startTime || "00:00",
    endTime || "00:00",
    parseInt(breakMins) || 0,
    parseInt(deduction) || 0,
    parseInt(hourlyWage) || 0,
    parseInt(allowance) || 0
  );

  const handleSave = async () => {
    const numericBreak = parseInt(breakMins) || 0;
    const numericDeduct = parseInt(deduction) || 0;
    const numericAllowance = parseInt(allowance) || 0;
    const numericHourlyWage = parseInt(hourlyWage) || 0;

    if (numericHourlyWage <= 0) {
      setError("時給は1円以上で入力してください");
      return;
    }

    const calc = calculateSalary(startTime, endTime, numericBreak, numericDeduct, numericHourlyWage, numericAllowance);

    if (calc.error) {
      setError(calc.error);
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      await onSave({
        date: dateStr,
        startTime,
        endTime,
        breakMinutes: numericBreak,
        deduction: numericDeduct,
        hourlyWage: numericHourlyWage,
        allowance: numericAllowance,
        memo,
        isTentative
      });

      onClose();
    } catch {
      setError("保存に失敗しました。通信状態を確認してもう一度お試しください。");
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsSaving(true);
    setError("");

    try {
      await onDelete(dateStr);
      onClose();
    } catch {
      setError("削除に失敗しました。通信状態を確認してもう一度お試しください。");
      setIsSaving(false);
    }
  };

  return (
    <BottomSheet
      title={`${format(date, "M月d日(E)", { locale: ja })} のシフト`}
      closeLabel="シフト入力を閉じる"
      onClose={onClose}
    >

      {error && <div className={styles.errorText}>{error}</div>}

      <div className={styles.timeGrid}>
        <label className={styles.inputGroup}>
          <span className={styles.inputLabel}>開始</span>
          <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
        </label>
        <label className={styles.inputGroup}>
          <span className={styles.inputLabel}>終了</span>
          <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
        </label>
      </div>

      <div className={styles.shiftPreview} aria-live="polite">
        <DayRibbon startTime={startTime || "00:00"} endTime={preview.error ? startTime || "00:00" : endTime || "00:00"} tentative={isTentative} orientation="horizontal" />
        <div className={styles.shiftPreviewScale} aria-hidden="true">
          {SCALE_HOURS.map(hour => (
            <span key={hour} style={{ left: `${ribbonPosition(hour)}%` }}>{hour}時</span>
          ))}
        </div>
        <p className={styles.shiftPreviewText}>
          {preview.error
            ? "終了時間を開始時間より後にしてください"
            : <>{preview.hours.toFixed(1)}時間で <strong>¥{preview.salary.toLocaleString()}</strong></>}
        </p>
      </div>

      <div className={styles.amountGrid}>
        <label className={styles.inputGroup}>
          <span className={styles.inputLabel}>休憩（分）</span>
          <input type="number" inputMode="numeric" value={breakMins} onChange={e => setBreakMins(e.target.value)} />
        </label>
        <label className={styles.inputGroup}>
          <span className={styles.inputLabel}>天引き（円）</span>
          <input type="number" inputMode="numeric" value={deduction} onChange={e => setDeduction(e.target.value)} />
        </label>
        <label className={styles.inputGroup}>
          <span className={styles.inputLabel}>手当（円）</span>
          <input type="number" inputMode="numeric" value={allowance} onChange={e => setAllowance(e.target.value)} />
        </label>
      </div>

      <div className={styles.compactSettingsRow}>
        <label className={styles.inputGroup}>
          <span className={styles.inputLabel}>時給（円）</span>
          <input type="number" inputMode="numeric" min="1" value={hourlyWage} onChange={e => setHourlyWage(e.target.value)} />
        </label>
        <div className={styles.compactToggleRow}>
          <span className={styles.toggleLabel}>仮のシフト</span>
          <button
            type="button"
            role="switch"
            aria-checked={isTentative}
            aria-label="仮のシフト"
            className={`${styles.toggle} ${isTentative ? styles.toggleOn : ""}`}
            onClick={() => setIsTentative(value => !value)}
          >
            <span className={styles.toggleThumb} />
          </button>
        </div>
      </div>

      <label className={styles.inputGroup}>
        <span className={styles.inputLabel}>メモ</span>
        <textarea
          rows={1}
          className={styles.memoInput}
          value={memo}
          onChange={e => setMemo(e.target.value)}
          placeholder="例: 仕込み担当"
        />
      </label>

      <div className={styles.modalActions}>
        {shift && (
          <button className={styles.btnDanger} onClick={handleDelete} disabled={isSaving}>
            {isSaving ? "処理中…" : "削除"}
          </button>
        )}
        <button className={styles.btnPrimary} onClick={handleSave} disabled={isSaving}>
          {isSaving ? "保存中…" : "保存"}
        </button>
      </div>
    </BottomSheet>
  );
}
