import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar/Navbar";
import CollectionBrowser, { CollectionView } from "@/components/CollectionBrowser/CollectionBrowser";
import { toVehicleSummary } from "@/data/collection";
import { getPublished } from "@/data/registry";
import { assertAssetFiles } from "@/data/assetFiles";
import styles from "./page.module.css";

const published = () => getPublished();

export function generateMetadata(): Metadata {
  const vehicles = published();
  const brands = [...new Set(vehicles.map((v) => v.identity.brand))];
  return {
    title: "Collection — MOTION / MOTOR",
    description: vehicles.length
      ? `The MOTION / MOTOR collection: ${vehicles.length} ${vehicles.length === 1 ? "vehicle" : "vehicles"} from ${brands.join(", ")}, with photography, specifications and 3D inspection.`
      : "The MOTION / MOTOR vehicle collection.",
    alternates: { canonical: "/collection" },
  };
}

/**
 * The full published collection, straight from the registry. Server-rendered (cards carry no 3D
 * data); the filter controls hydrate on the client and keep their state in the URL.
 */
export default function CollectionPage() {
  const vehicles = published();
  assertAssetFiles(vehicles);
  const items = vehicles.map(toVehicleSummary);
  const count = String(items.length).padStart(2, "0");

  return (
    <>
      <Navbar solid />
      <main id="main" className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            <span className={styles.count}>{count}</span> Automotive collection
          </p>
          <h1 className={styles.title}>The Collection</h1>
          <p className={styles.lede}>
            A curated exhibition of performance machines. Study each vehicle in detail: its specifications, its photography and, where
            available, the car itself in the 3D studio.
          </p>
        </header>

        {items.length ? (
          <Suspense fallback={<CollectionView items={items} filters={{ q: "", brand: null, segment: null }} />}>
            <CollectionBrowser items={items} />
          </Suspense>
        ) : (
          <p className={styles.empty}>The collection is being prepared. Please check back soon.</p>
        )}
      </main>
    </>
  );
}
