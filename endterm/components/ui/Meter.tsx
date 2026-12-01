import styles from "@/styles/Ui.module.css";

interface MeterProps {
  label: string;
  value: number;
  max?: number;
  tone?: "ecto" | "violet" | "pink" | "amber" | "red";
  text?: string;
}

export function Meter({ label, value, max = 100, tone = "violet", text }: MeterProps) {
  const percent = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className={styles.meter}>
      <div className={styles.meterHead}>
        <span>{label}</span>
        <span>{text ?? value}</span>
      </div>
      <div className={styles.track} role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div className={`${styles.fill} ${styles[tone]}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
