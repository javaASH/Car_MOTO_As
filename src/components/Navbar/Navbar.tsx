import Link from "next/link";
import { brandName, primaryNav } from "@/data/navigation";
import SoundToggle from "@/components/SoundToggle/SoundToggle";
import MenuToggle from "@/components/MenuToggle/MenuToggle";
import styles from "./Navbar.module.css";

interface NavbarProps {
  /** Content pages: a solid bar that stays readable over scrolling content (the homepage overlays its hero). */
  solid?: boolean;
}

export default function Navbar({ solid = false }: NavbarProps) {
  const [first, second] = brandName.split(" / ");

  return (
    <header className={solid ? `${styles.header} ${styles.solid}` : styles.header}>
      <Link href="/" className={styles.brand} aria-label={`${brandName} — home`}>
        <span>{first}</span>
        <span className={styles.slash} aria-hidden="true">
          /
        </span>
        <span>{second}</span>
      </Link>

      <nav className={styles.nav} aria-label="Primary">
        <ul className={styles.list}>
          {primaryNav.map((item) => (
            <li key={item.href}>
              {item.href.startsWith("/") ? (
                <Link href={item.href} className={styles.link}>
                  {item.label}
                </Link>
              ) : (
                <a href={item.href} className={styles.link}>
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.actions}>
        <SoundToggle />
        <span className={styles.divider} aria-hidden="true" />
        <MenuToggle items={primaryNav} />
      </div>
    </header>
  );
}
