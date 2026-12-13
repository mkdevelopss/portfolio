import Image from "next/image";
import Link from "next/link";
import { film } from "@/data/tours";
import styles from "./FilmSpotlight.module.css";

export function FilmSpotlight() {
  return (
    <section id="films" aria-labelledby="film-title" className="container">
      <Link href="/cinema" prefetch={false} className={styles.spotlight}>
        <Image src="/films/table-seven.webp" width={284} height={505} alt="" loading="lazy" unoptimized />
        <div>
          <small>Project films</small>
          <h2 id="film-title">FoodDora at Table 7</h2>
          <p>Follow two diners from a QR scan to a Ludo match and the final bill.</p>
        </div>
        <strong>Watch <span>{film("fooddora").duration}</span></strong>
      </Link>
    </section>
  );
}
