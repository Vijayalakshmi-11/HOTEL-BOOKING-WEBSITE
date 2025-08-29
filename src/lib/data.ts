import type { Room } from "@/lib/types";
import { BedDouble, Users, Wifi, Tv, Coffee, Bath } from "lucide-react";

export const roomTypes: Room[] = [
  {
    id: "deluxe",
    name: "Deluxe Room",
    description: "A spacious and elegant room with a king-sized bed, offering stunning city views and premium amenities for a relaxing stay.",
    image: "https://picsum.photos/800/600",
    imageHint: "modern hotel room",
    features: [
      { name: "1 King Bed", icon: BedDouble },
      { name: "2 Guests", icon: Users },
      { name: "Free Wi-Fi", icon: Wifi },
      { name: "Flat Screen TV", icon: Tv },
    ],
    basePrice: 150,
    extraPersonPrice: 50,
    extraChildPrice: 25,
    breakfastPrice: 20,
  },
  {
    id: "suite",
    name: "Executive Suite",
    description: "Experience luxury in our executive suite, featuring a separate living area, a private balcony, and exclusive access to the club lounge.",
    image: "https://picsum.photos/800/600?q=2",
    imageHint: "luxury hotel suite",
    features: [
      { name: "1 King Bed, 1 Sofa Bed", icon: BedDouble },
      { name: "Up to 4 Guests", icon: Users },
      { name: "High-speed Wi-Fi", icon: Wifi },
      { name: "Jacuzzi Bath", icon: Bath },
    ],
    basePrice: 250,
    extraPersonPrice: 50,
    extraChildPrice: 25,
    breakfastPrice: 25,
  },
  {
    id: "family",
    name: "Family Room",
    description: "Perfect for families, this room offers two queen beds, a comfortable seating area, and fun amenities to keep everyone entertained.",
    image: "https://picsum.photos/800/600?q=3",
    imageHint: "family hotel room",
    features: [
      { name: "2 Queen Beds", icon: BedDouble },
      { name: "Up to 4 Guests", icon: Users },
      { name: "Free Wi-Fi", icon: Wifi },
      { name: "Coffee Maker", icon: Coffee },
    ],
    basePrice: 200,
    extraPersonPrice: 50,
    extraChildPrice: 25,
    breakfastPrice: 15,
  },
];
