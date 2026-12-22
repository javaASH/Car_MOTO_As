import Navbar from "@/components/Navbar/Navbar";
import HeroSection from "@/components/HeroSection/HeroSection";
import VehicleSequence from "@/components/VehicleShowroom/VehicleSequence";
import { vehicles } from "@/data/vehicles";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main">
        <HeroSection vehicles={vehicles} />
        <VehicleSequence vehicles={vehicles} />
      </main>
    </>
  );
}
