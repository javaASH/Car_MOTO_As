import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar/Navbar";
import InspectorProvider from "@/components/Vehicle3D/InspectorProvider";
import InspectButton from "@/components/Vehicle3D/InspectButton";
import VehicleGallery from "@/components/VehicleGallery/VehicleGallery";
import { DetailSection, InspectPanel, RelatedVehicles, VehicleColors, VehicleHero, VehicleIntro, VehicleSpecs } from "@/components/VehicleDetail/VehicleDetail";
import { capabilitiesOf, getPublished } from "@/data/registry";
import { galleryGroups, getPublicVehicle, metaDescription, primaryImage, relatedVehicles, specItems, toVehicleSummary, vehicleHref } from "@/data/collection";
import { resolveModel3D } from "@/data/resolveModel";
import { toLegacyVehicle } from "@/data/vehicles";
import { assertAssetFiles } from "@/data/assetFiles";
import { VEHICLE_SEGMENTS } from "@/data/segments";
import styles from "../page.module.css";

/**
 * Each vehicle URL is its own fully prerendered page (no shared App Shell), so navigations into
 * this segment may wait for that page's prefetch. Reading `params` at the top keeps unknown and
 * draft ids a real 404 instead of a streamed not-found inside a 200 shell.
 */
export const instant = false;

/** Every published vehicle is prerendered. Cache Components needs at least one param: an empty collection gets a sentinel that 404s. */
export function generateStaticParams() {
  const ids = getPublished().map((v) => ({ id: v.id }));
  return ids.length ? ids : [{ id: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/collection/[id]">): Promise<Metadata> {
  const { id } = await params;
  const v = getPublicVehicle(id);
  if (!v) return { title: "Vehicle not found — MOTION / MOTOR" };
  const name = `${v.identity.brand} ${v.identity.model}`;
  const hero = primaryImage(v, "hero");
  // Open Graph image only for real photography (the shared placeholder render is not a preview of the car).
  const ogImage = hero && !hero.isPlaceholder ? [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }] : undefined;
  return {
    title: `${name} — MOTION / MOTOR`,
    description: metaDescription(v),
    alternates: { canonical: vehicleHref(v.id) },
    openGraph: { title: name, description: metaDescription(v), type: "website", images: ogImage },
  };
}

/** One page architecture for every published vehicle; sections appear only when their data exists. */
export default async function VehiclePage({ params }: PageProps<"/collection/[id]">) {
  const { id } = await params;
  const v = getPublicVehicle(id);
  if (!v) notFound();
  assertAssetFiles([v]);

  const { brand, model, category, tagline, year, segment, description } = v.identity;
  const name = `${brand} ${model}`;
  const groups = galleryGroups(v);
  const specs = specItems(v);
  const related = relatedVehicles(v).map(toVehicleSummary);
  const model3D = capabilitiesOf(v).inspection ? resolveModel3D(v) : undefined;

  return (
    <>
      <Navbar solid />
      <main id="main" className={styles.detail}>
        <VehicleHero
          brand={brand}
          model={model}
          category={category}
          tagline={tagline}
          year={year}
          segmentLabel={segment ? VEHICLE_SEGMENTS[segment] : undefined}
          image={primaryImage(v, "hero")}
        />

        <VehicleIntro category={category} description={description} />

        {groups.length > 0 && (
          <DetailSection id="gallery" eyebrow="Photography" title="Gallery">
            <VehicleGallery groups={groups} vehicleName={name} />
          </DetailSection>
        )}

        {specs.length > 0 && (
          <DetailSection id="specs" eyebrow="Technical data" title="Specifications">
            <VehicleSpecs items={specs} indicative={v.specs.status !== "verified"} />
          </DetailSection>
        )}

        {v.colors.length > 0 && (
          <DetailSection id="colors" eyebrow="Finish" title="Available colours">
            <VehicleColors colors={v.colors} />
          </DetailSection>
        )}

        {model3D && (
          <DetailSection id="inspect" eyebrow="3D studio" title="Inspect the vehicle">
            {/* The existing universal inspector; its code and the model load only when opened. */}
            <InspectorProvider vehicles={[toLegacyVehicle(v)]} models={{ [v.id]: model3D }}>
              <InspectPanel name={name}>
                <InspectButton vehicleId={v.id} label={name} />
              </InspectPanel>
            </InspectorProvider>
          </DetailSection>
        )}

        {related.length > 0 && (
          <DetailSection id="related" eyebrow="Continue" title="More from the collection">
            <RelatedVehicles vehicles={related} />
          </DetailSection>
        )}
      </main>
    </>
  );
}
