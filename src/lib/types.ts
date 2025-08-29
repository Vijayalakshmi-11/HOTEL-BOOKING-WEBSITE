export type Room = {
  id: string;
  name: string;
  description: string;
  image: string;
  imageHint: string;
  features: { name: string; icon: React.ComponentType<{ className?: string }> }[];
  basePrice: number; // Price per night for up to 2 adults
  extraPersonPrice: number; // Price per extra adult per night
  extraChildPrice: number; // Price per child per night
  breakfastPrice: number; // Price for breakfast per person per night
};
