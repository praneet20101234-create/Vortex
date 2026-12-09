import * as React from "react";
import { createRoot } from "react-dom/client";
import { VortexProvider } from "@/components/vortex/store";
import { AppShell } from "@/components/vortex/app-shell";

(window as unknown as { __VORTEX_STATIC__: boolean }).__VORTEX_STATIC__ = true;

createRoot(document.getElementById("root")!).render(
  <VortexProvider>
    <AppShell />
  </VortexProvider>
);
