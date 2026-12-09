import { VortexProvider } from "@/components/vortex/store";
import { AppShell } from "@/components/vortex/app-shell";

export default function Home() {
  return (
    <VortexProvider>
      <AppShell />
    </VortexProvider>
  );
}
