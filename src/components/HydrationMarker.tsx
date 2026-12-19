"use client";

import { useEffect } from "react";

/**
 * Marks <html data-hydrated="true"> once React has hydrated the page, so browser
 * tests can wait for interactive controls instead of clicking server-rendered
 * markup whose handlers are not attached yet. Renders nothing.
 */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);
  return null;
}
