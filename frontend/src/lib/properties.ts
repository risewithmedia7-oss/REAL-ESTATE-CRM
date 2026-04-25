import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";
import property4 from "@/assets/property-4.jpg";
import property5 from "@/assets/property-5.jpg";
import property6 from "@/assets/property-6.jpg";

export interface Property {
  id: string;
  title: string;
  price: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  sqft: string;
  image: string;
  description: string;
  features: string[];
  phone: string;
  images: string[];
}

export const properties: Property[] = [
  {
    id: "1",
    title: "Villa Serenità",
    price: "$12,500,000",
    location: "Beverly Hills, CA",
    bedrooms: 7,
    bathrooms: 9,
    sqft: "14,200",
    image: property1,
    description: "An architectural masterpiece nestled in the heart of Beverly Hills. This contemporary estate features soaring ceilings, walls of glass, and seamless indoor-outdoor living spaces surrounding a resort-style infinity pool.",
    features: ["Infinity Pool", "Home Theater", "Wine Cellar", "Smart Home", "Guest House", "Panoramic Views"],
    phone: "+1 (310) 555-0100",
    images: [property1],
  },
  {
    id: "2",
    title: "Casa del Sol",
    price: "$8,900,000",
    location: "Scottsdale, AZ",
    bedrooms: 6,
    bathrooms: 7,
    sqft: "11,800",
    image: property2,
    description: "A breathtaking Mediterranean-inspired estate set on sprawling manicured grounds. Stone archways, terracotta details, and lush gardens create an atmosphere of timeless European grandeur.",
    features: ["Fountain Courtyard", "Outdoor Kitchen", "Library", "Spa Suite", "6-Car Garage", "Tennis Court"],
    phone: "+1 (480) 555-0200",
    images: [property2],
  },
  {
    id: "3",
    title: "The Apex Penthouse",
    price: "$18,750,000",
    location: "Manhattan, NY",
    bedrooms: 4,
    bathrooms: 5,
    sqft: "6,800",
    image: property3,
    description: "Crown jewel of the Manhattan skyline. This penthouse offers floor-to-ceiling windows with unobstructed 360-degree views, a private terrace, and finishes curated by world-renowned designers.",
    features: ["360° Views", "Private Terrace", "Concierge", "Chef's Kitchen", "Fireplace Lounge", "Art Gallery Wall"],
    phone: "+1 (212) 555-0300",
    images: [property3],
  },
  {
    id: "4",
    title: "Château Beaumont",
    price: "$15,200,000",
    location: "Greenwich, CT",
    bedrooms: 8,
    bathrooms: 10,
    sqft: "16,500",
    image: property4,
    description: "A stately French château-style residence surrounded by meticulously landscaped gardens. Grand proportions, exquisite millwork, and a timeless elegance define every room of this extraordinary home.",
    features: ["Grand Foyer", "Ballroom", "Horse Stables", "Pool House", "Rose Garden", "Gated Entry"],
    phone: "+1 (203) 555-0400",
    images: [property4],
  },
  {
    id: "5",
    title: "Oceanfront Paradise",
    price: "$22,000,000",
    location: "Turks & Caicos",
    bedrooms: 6,
    bathrooms: 7,
    sqft: "9,200",
    image: property5,
    description: "Ultimate beachfront luxury on pristine white sand. This island estate offers panoramic ocean views from every room, a private beach, and the finest tropical living experience imaginable.",
    features: ["Private Beach", "Infinity Edge Pool", "Beach Cabana", "Dock Access", "Outdoor Shower", "Hurricane Rated"],
    phone: "+1 (649) 555-0500",
    images: [property5],
  },
  {
    id: "6",
    title: "Eagle's Nest Retreat",
    price: "$9,800,000",
    location: "Aspen, CO",
    bedrooms: 5,
    bathrooms: 6,
    sqft: "8,400",
    image: property6,
    description: "Perched on a dramatic cliffside with sweeping mountain vistas. This modern retreat blends natural stone and warm wood with cutting-edge design, creating a sanctuary above the clouds.",
    features: ["Mountain Views", "Heated Pool", "Ski Access", "Stone Fireplace", "Media Room", "Observation Deck"],
    phone: "+1 (970) 555-0600",
    images: [property6],
  },
];
