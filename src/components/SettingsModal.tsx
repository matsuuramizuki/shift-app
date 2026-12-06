import { useState } from "react";
import { LogOut, Copy, Check, CalendarDays, RefreshCw } from "lucide-react";
import styles from "@/app/page.module.css";
import type { Settings } from "@/lib/store";
import { BottomSheet } from "./BottomSheet";

interface SettingsModalProps {
  userId: string;
  settings: Settings;
  onClose: () => void;
  onSave: (settings: Settings) => Promise<void> | void;
  onSignOut: () => void;
}

export function SettingsModal({ userId, settings, onClose, onSave, onSignOut }: SettingsModalProps) {
  const [wage, setWage] = useState(settings.defaultHourlyWage.toString());
  const [paydayStr, setPaydayStr] = useState(settings.payday ? settings.payday.toString() : "");
  const [copied, setCopied] = useState(false);
  const [calendarRefreshKey, setCalendarRefreshKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const baseCalendarUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/api/calendar/${userId}`
    : '';
  const calendarUrl = calendarRefreshKey
    ? `${baseCalendarUrl}?refresh=${calendarRefreshKey}`
    : baseCalendarUrl;

  const handleCopyUrl = async (url: string = calendarUrl) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleCreateFreshCalendarUrl = () => {
    const refreshKey = Date.now().toString(36);
    const freshUrl = `${baseCalendarUrl}?refresh=${refreshKey}`;

    setCalendarRefreshKey(refreshKey);
    void handleCopyUrl(freshUrl);
  };

  const handleSave = async () => {
    const numValue = parseInt(wage, 10);
    const numPayday = parseInt(paydayStr, 10);
    
    if (isNaN(numValue) || numValue < 0) {
      setError("基本時給は0円以上で入力してください。");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      await onSave({
        defaultHourlyWage: numValue,
        payday: !isNaN(numPayday) && numPayday >= 1 && numPayday <= 31 ? numPayday : undefined
      });
      onClose();
    } catch {
      setError("設定の保存に失敗しました。通信状態を確認してもう一度お試しください。");
      setIsSaving(false);
    }
  };

  return (
    <BottomSheet title="設定" closeLabel="設定を閉じる" onClose={onClose}>

      {error && <div className={styles.errorText}>{error}</div>}

      <label className={styles.inputGroup}>
        <span className={styles.inputLabel}>基本時給（円）</span>
        <input 
          type="number" 
          inputMode="numeric" 
          value={wage} 
          onChange={e => setWage(e.target.value)} 
        />
      </label>

      <label className={styles.inputGroup}>
        <span className={styles.inputLabel}>給与日（1〜31、空欄で表示しない）</span>
        <input 
          type="number" 
          inputMode="numeric" 
          min="1"
          max="31"
          value={paydayStr} 
          onChange={e => setPaydayStr(e.target.value)} 
          placeholder="例: 25"
        />
      </label>

      <p className={styles.settingsNote}>
        時給を変えても、保存済みのシフトの給与は変わりません。新しく追加するシフトから適用されます。<br />
        給与日を設定すると、カレンダーのその日に前月分の給与合計が表示されます。
      </p>

      <button className={styles.btnPrimary} onClick={handleSave} disabled={isSaving}>
        {isSaving ? "保存中…" : "設定を保存"}
      </button>

      <hr className={styles.divider} />

      <div className={styles.calendarSection}>
        <h3 className={styles.calendarTitle}>
          <CalendarDays size={16} /> カレンダーに同期
        </h3>
        <p className={styles.calendarDescription}>
          GoogleカレンダーやiPhoneカレンダーの「URLで追加（照会）」に設定すると、シフトが自動同期されます。
        </p>
        <div className={styles.calendarCopyRow}>
          <input 
            readOnly 
            value={calendarUrl} 
            aria-label="カレンダー連携URL"
            className={styles.calendarUrl}
          />
          <button 
            type="button"
            onClick={() => void handleCopyUrl()}
            aria-label={copied ? "コピーしました" : "URLをコピー"}
            className={styles.copyButton}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
        <button
          type="button"
          onClick={handleCreateFreshCalendarUrl}
          className={styles.calendarRefreshButton}
        >
          <RefreshCw size={15} />
          新しい連携URLを作成してコピー
        </button>
        <p className={styles.calendarRefreshNote}>
          反映が止まった場合は、新しいURLでカレンダーを追加し直してください。
        </p>
      </div>

      <hr className={styles.divider} />

      <button 
        className={`${styles.btnDanger} ${styles.btnWithIcon}`}
        onClick={onSignOut}
      >
        <LogOut size={20} />
        ログアウト
      </button>
    </BottomSheet>
  );
}
