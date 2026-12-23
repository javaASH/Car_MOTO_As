import type { Vehicle, VehicleImage } from "@/types/vehicle";

const placeholderRender = (label: string): VehicleImage => ({
  src: "/vehicles/placeholder-coupe.svg",
  width: 1600,
  height: 600,
  alt: `Placeholder silhouette of a dark sports coupé standing in for the ${label}, shown in side profile`,
  isPlaceholder: true,
  groundLine: 532 / 600,
  wheels: {
    src: "/vehicles/placeholder-wheel.svg",
    diameter: 184 / 1600,
    centers: [
      [430 / 1600, 440 / 600],
      [1215 / 1600, 440 / 600],
    ],
  },
});


export const vehicles: readonly Vehicle[] = [
  {
    id: "porsche-911-gt3-rs",
    brand: "Porsche",
    model: "911 GT3 RS",
    category: "Track-focused sports car",
    tagline: "The art of performance",
    heroImage: placeholderRender("Porsche 911 GT3 RS"),
    model3DPath: "/models/porsche-911-gt3-rs/model.glb",
    engine: "4.0L naturally aspirated flat-six",
    horsepower: 525,
    torque: 465,
    acceleration: 3.2,
    transmission: "7-speed PDK",
    availableColors: [
      { id: "black", name: "Black", hex: "#0B0C0D" },
      { id: "gt-silver", name: "GT Silver Metallic", hex: "#A7ABAF" },
      { id: "shark-blue", name: "Shark Blue", hex: "#1F5FA8" },
    ],
    specStatus: "unverified",
  },
  {
    id: "bmw-m4-competition",
    brand: "BMW",
    model: "M4 Competition",
    category: "High-performance coupé",
    tagline: "Precision, uncompromised",
    heroImage: placeholderRender("BMW M4 Competition"),
    model3DPath: "/models/bmw-m4-competition/model.glb",
    engine: "3.0L twin-turbocharged inline-six",
    horsepower: 530,
    torque: 650,
    acceleration: 3.9,
    transmission: "8-speed M Steptronic",
    availableColors: [
      { id: "black-sapphire", name: "Black Sapphire Metallic", hex: "#101215" },
      { id: "isle-of-man-green", name: "Isle of Man Green", hex: "#1E4D3B" },
      { id: "brooklyn-grey", name: "Brooklyn Grey", hex: "#8C9093" },
    ],
    specStatus: "unverified",
  },
  {
    id: "mercedes-benz-amg-gt-black-series",
    brand: "Mercedes-Benz",
    model: "AMG GT Black Series",
    category: "Track-focused supercar",
    tagline: "Power in its purest form",
    heroImage: placeholderRender("Mercedes-Benz AMG GT Black Series"),
    model3DPath: "/models/mercedes-benz-amg-gt-black-series/model.glb",
    engine: "4.0L twin-turbocharged flat-plane V8",
    horsepower: 730,
    torque: 800,
    acceleration: 3.2,
    transmission: "7-speed AMG Speedshift DCT",
    availableColors: [
      { id: "obsidian-black", name: "Obsidian Black", hex: "#0A0B0D" },
      { id: "high-tech-silver", name: "High-Tech Silver", hex: "#B3B6B9" },
      { id: "jupiter-red", name: "Jupiter Red", hex: "#8E1B1B" },
    ],
    specStatus: "unverified",
  },
];

export const featuredVehicleIndex = 0;

export function getVehicleById(id: string): Vehicle | undefined {
  return vehicles.find((vehicle) => vehicle.id === id);
}
