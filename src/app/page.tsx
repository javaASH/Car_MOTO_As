import Navbar from "@/components/Navbar/Navbar";
import HeroSection from "@/components/HeroSection/HeroSection";
import VehicleSequence from "@/components/VehicleShowroom/VehicleSequence";
import InspectorProvider from "@/components/Vehicle3D/InspectorProvider";
import { vehicles } from "@/data/vehicles";
import { allVehicles } from "@/data/registry";
import { vehicleModels } from "@/data/vehicleModels";
import { assertAssetFiles } from "@/data/assetFiles";

export default function Home() {
  // Fails the build (prerender) if a registered model or image is missing from public/.
  assertAssetFiles(allVehicles);
  const models = Object.fromEntries(vehicles.flatMap((v) => (vehicleModels[v.id] ? [[v.id, vehicleModels[v.id]]] : [])));

  return (
    <>
      <Navbar />
      <InspectorProvider vehicles={vehicles} models={models}>
        <main id="main">
          <HeroSection vehicles={vehicles} />
          <VehicleSequence vehicles={vehicles} />
        </main>
      </InspectorProvider>
    </>
  );
}
