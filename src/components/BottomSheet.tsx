import { useEffect, useId } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import styles from "@/app/page.module.css";

interface BottomSheetProps {
  title: ReactNode;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheet({ title, closeLabel, onClose, children }: BottomSheetProps) {
  const titleId = useId();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className={styles.modalOverlay}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.modalContent} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className={styles.modalHandle} />
        <div className={styles.modalHeader}>
          <h2 id={titleId}>{title}</h2>
          <button type="button" aria-label={closeLabel} onClick={onClose}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
