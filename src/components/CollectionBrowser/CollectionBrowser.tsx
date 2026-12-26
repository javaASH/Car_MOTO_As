"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { VehicleSummary } from "@/data/collection";
import VehicleCard from "@/components/VehicleCard/VehicleCard";
import styles from "./CollectionBrowser.module.css";

export interface CollectionFilters {
  q: string;
  brand: string | null;
  segment: string | null;
}

const NO_FILTERS: CollectionFilters = { q: "", brand: null, segment: null };

const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Vehicles matching the search text (brand, model, category, class) and the selected filters. */
export function filterVehicles(items: readonly VehicleSummary[], f: CollectionFilters) {
  const terms = normalise(f.q).split(/\s+/).filter(Boolean);
  return items.filter((v) => {
    if (f.brand && v.brand !== f.brand) return false;
    if (f.segment && v.segment !== f.segment) return false;
    if (!terms.length) return true;
    const haystack = normalise(`${v.brand} ${v.model} ${v.category} ${v.segmentLabel ?? ""}`);
    return terms.every((t) => haystack.includes(t));
  });
}

interface ViewProps {
  items: readonly VehicleSummary[];
  filters: CollectionFilters;
  /** Absent in the server-rendered fallback (controls are inert until the page is interactive). */
  onChange?: (next: Partial<CollectionFilters>, history: "push" | "replace") => void;
  searchRef?: React.Ref<HTMLInputElement>;
}

/** Filter bar + grid. Pure: rendered by the server (no filters) and by the interactive browser. */
export function CollectionView({ items, filters, onChange, searchRef }: ViewProps) {
  const brands = useMemo(() => [...new Set(items.map((v) => v.brand))].sort((a, b) => a.localeCompare(b)), [items]);
  const segments = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of items) if (v.segment && v.segmentLabel) map.set(v.segment, v.segmentLabel);
    return [...map].sort((a, b) => a[1].localeCompare(b[1]));
  }, [items]);
  const results = filterVehicles(items, filters);
  const active = !!(filters.q || filters.brand || filters.segment);
  const inert = !onChange;

  return (
    <>
      <div className={styles.bar} role="search">
        <label className={styles.search}>
          <span className="visually-hidden">Search the collection</span>
          <input
            ref={searchRef}
            type="search"
            name="q"
            placeholder="Search brand or model"
            defaultValue={filters.q}
            autoComplete="off"
            disabled={inert}
            onChange={(e) => onChange?.({ q: e.currentTarget.value }, "replace")}
          />
        </label>

        {brands.length > 1 && (
          <div className={styles.group} role="group" aria-label="Brand">
            <span className={styles.groupLabel} aria-hidden="true">
              Brand
            </span>
            <button type="button" className={styles.chip} aria-pressed={!filters.brand} disabled={inert} onClick={() => onChange?.({ brand: null }, "push")}>
              All
            </button>
            {brands.map((b) => (
              <button key={b} type="button" className={styles.chip} aria-pressed={filters.brand === b} disabled={inert} onClick={() => onChange?.({ brand: filters.brand === b ? null : b }, "push")}>
                {b}
              </button>
            ))}
          </div>
        )}

        {segments.length > 1 && (
          <div className={styles.group} role="group" aria-label="Class">
            <span className={styles.groupLabel} aria-hidden="true">
              Class
            </span>
            <button type="button" className={styles.chip} aria-pressed={!filters.segment} disabled={inert} onClick={() => onChange?.({ segment: null }, "push")}>
              All
            </button>
            {segments.map(([key, label]) => (
              <button key={key} type="button" className={styles.chip} aria-pressed={filters.segment === key} disabled={inert} onClick={() => onChange?.({ segment: filters.segment === key ? null : key }, "push")}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.summary}>
        <p aria-live="polite">
          {active ? `Showing ${results.length} of ${items.length}` : `${items.length} ${items.length === 1 ? "vehicle" : "vehicles"}`}
        </p>
        {active && (
          <button type="button" className={styles.clear} onClick={() => onChange?.(NO_FILTERS, "push")}>
            Clear filters
          </button>
        )}
      </div>

      {results.length ? (
        <ul className={styles.grid}>
          {results.map((v, i) => (
            <li key={v.id}>
              <VehicleCard vehicle={v} eager={i < 2} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>No vehicles match</p>
          <p className={styles.emptyText}>Try another search, or clear the filters to see the whole collection.</p>
          <button type="button" className={styles.clear} onClick={() => onChange?.(NO_FILTERS, "push")}>
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}

/**
 * Interactive collection: search and filters live in the URL (`?q=&brand=&class=`), so views can
 * be shared and browser history works. Search updates replace the entry; filter choices push one.
 */
export default function CollectionBrowser({ items }: { items: readonly VehicleSummary[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchRef = useRef<HTMLInputElement>(null);
  const filters: CollectionFilters = { q: params.get("q") ?? "", brand: params.get("brand"), segment: params.get("class") };

  // Back/forward or "Clear" changed the query: reflect it in the (uncontrolled) search field.
  useEffect(() => {
    const input = searchRef.current;
    if (input && input.value !== filters.q) input.value = filters.q;
  }, [filters.q]);

  const onChange = (next: Partial<CollectionFilters>, history: "push" | "replace") => {
    const merged = { ...filters, ...next };
    const qs = new URLSearchParams();
    if (merged.q.trim()) qs.set("q", merged.q);
    if (merged.brand) qs.set("brand", merged.brand);
    if (merged.segment) qs.set("class", merged.segment);
    const url = qs.size ? `${pathname}?${qs}` : pathname;
    router[history](url, { scroll: false });
  };

  return <CollectionView items={items} filters={filters} onChange={onChange} searchRef={searchRef} />;
}
