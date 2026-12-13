import Image from "next/image";
import Link from "next/link";
import styles from "./FilmSpotlight.module.css";

export function FilmSpotlight() {
  return (
    <section id="films" aria-labelledby="film-title" className="container">
      <Link href="/cinema/distribution" prefetch={false} className={styles.spotlight}>
        <Image src="/films/distribution-cover.webp" width={284} height={505} alt="" loading="lazy" unoptimized />
        <div>
          <small>Behind the screen</small>
          <h2 id="film-title">Project films</h2>
          <p>Watch DistributionOS, FoodDora and MarketBid in action. Skip to a chapter or watch the full tour.</p>
        </div>
        <strong>Explore films</strong>
      </Link>
    </section>
  );
}
