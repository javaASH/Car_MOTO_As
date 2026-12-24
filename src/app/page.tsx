import Navbar from "@/components/Navbar/Navbar";
import HeroSection from "@/components/HeroSection/HeroSection";
import VehicleSequence from "@/components/VehicleShowroom/VehicleSequence";
import InspectorProvider from "@/components/Vehicle3D/InspectorProvider";
import { vehicles } from "@/data/vehicles";
import { allVehicles } from "@/data/registry";
import { assertModelFiles } from "@/data/modelFiles";

export default function Home() {
  // Fails the build (prerender) if a registered model file is missing from public/.
  assertModelFiles(allVehicles);

  return (
    <>
      <Navbar />
      <InspectorProvider vehicles={vehicles}>
        <main id="main">
          <HeroSection vehicles={vehicles} />
          <VehicleSequence vehicles={vehicles} />
        </main>
      </InspectorProvider>
    </>
  );
}
