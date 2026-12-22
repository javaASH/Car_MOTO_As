import Navbar from "@/components/Navbar/Navbar";
import HeroSection from "@/components/HeroSection/HeroSection";
import { featuredVehicleIndex, vehicles } from "@/data/vehicles";

export default function Home() {
  const vehicle = vehicles[featuredVehicleIndex];

  return (
    <>
      <Navbar />
      <main id="main">
        <HeroSection
          vehicle={vehicle}
          position={featuredVehicleIndex + 1}
          total={vehicles.length}
        />
      </main>
    </>
  );
}
