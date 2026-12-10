import { Pin, Sparkle } from "@/components/ui/Icons";
import styles from "./ProfileCard.module.css";

interface ProfileCardProps {
  name: string;
  initials: string;
  title: string;
  location?: string;
}

/** Decorative identity card; the hero and skills sections provide its accessible content. */
export function ProfileCard({ name, initials, title, location }: ProfileCardProps) {
  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.orbit} />
      <span className={styles.orbitDot} />

      <div className={styles.card}>
        <div className={styles.cardTop}>
          <span>My creative space</span>
          <Sparkle />
        </div>

        <div className={styles.monogram}>
          <span>
            {initials}<span className={styles.period}>.</span>
          </span>
        </div>

        <div className={styles.identity}>
          <strong>{name}</strong>
          <p>{title}</p>
          {location ? (
            <span className={styles.location}><Pin /> {location}</span>
          ) : null}
        </div>

        <div className={styles.tags}>
          <span>Python</span>
          <span>AI / ML</span>
          <span>Web</span>
        </div>
      </div>

      <div className={styles.codeSticker}>&lt;hello, world /&gt;</div>
      <span className={styles.spark}>✳</span>
    </div>
  );
}
