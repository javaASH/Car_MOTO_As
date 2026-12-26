import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import styles from "./collection/page.module.css";

/** Unknown routes and vehicles that are not (or no longer) public. */
export default function NotFound() {
  return (
    <>
      <Navbar solid />
      <main id="main" className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            <span className={styles.count}>404</span> Not found
          </p>
          <h1 className={styles.title}>Off the map</h1>
          <p className={styles.lede}>This page or vehicle is not part of the collection.</p>
        </header>
        <p className={styles.links}>
          <Link href="/collection">Browse the collection →</Link>
          <Link href="/">Back to the showroom →</Link>
        </p>
      </main>
    </>
  );
}
