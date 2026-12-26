"use client";

import { use, useEffect, type ReactNode } from "react";
import { modelCache } from "./modelCache";

interface ModelGateProps {
  url: string;
  /** Called once the load has failed (the gate then renders nothing). */
  onError: (message: string) => void;
  children: ReactNode;
}

/**
 * Suspends until a model's load settles, then renders its children — or nothing if it failed.
 * Failures are reported through `onError` instead of being thrown: inside an R3F canvas even an
 * error caught by a boundary is reported to the browser as uncaught, so viewers show their own
 * failure state from this callback. Shared by the homepage showroom and the overlay viewer.
 */
export default function ModelGate({ url, onError, children }: ModelGateProps) {
  use(modelCache.settled(url));
  const failed = modelCache.status(url) === "error";
  useEffect(() => {
    if (failed) onError(modelCache.error(url) ?? "The model could not be loaded.");
  }, [failed, url, onError]);
  return failed ? null : children;
}
