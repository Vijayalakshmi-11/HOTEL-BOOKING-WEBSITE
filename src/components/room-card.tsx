"use client";

import * as React from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Loader2, PartyPopper } from "lucide-react";

import type { Room } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

interface RoomCardProps {
  room: Room;
  searchParams: {
    dates: { from: Date; to: Date };
    adults: number;
    children: number;
    nights: number;
  };
}

const bookingFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().min(10, { message: "Please enter a valid phone number." }),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export default function RoomCard({ room, searchParams }: RoomCardProps) {
  const [withBreakfast, setWithBreakfast] = React.useState(false);
  const [isBooking, setIsBooking] = React.useState(false);
  const [bookingComplete, setBookingComplete] = React.useState(false);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const { toast } = useToast();
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { name: "", email: "", phone: "" },
  });

  const { adults, children, nights } = searchParams;
  const extraAdults = Math.max(0, adults - 2);
  const totalGuests = adults + children;

  const baseFare = room.basePrice * nights;
  const extrasFare = (extraAdults * room.extraPersonPrice + children * room.extraChildPrice) * nights;
  const breakfastFare = withBreakfast ? totalGuests * room.breakfastPrice * nights : 0;
  const totalPrice = baseFare + extrasFare + breakfastFare;

  const onSubmit = async (values: BookingFormValues) => {
    setIsBooking(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Booking Details:", {
      ...values,
      room: room.name,
      ...searchParams,
      totalPrice,
      withBreakfast,
    });
    setIsBooking(false);
    setBookingComplete(true);

    toast({
      title: "Booking Confirmed!",
      description: `Thank you, ${values.name}! Your ${room.name} is booked.`,
      duration: 5000,
    });
  };

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      // Reset state when dialog closes
      setTimeout(() => {
        form.reset();
        setBookingComplete(false);
      }, 300);
    }
  }

  return (
    <Card className="flex flex-col overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-0">
        <div className="aspect-w-4 aspect-h-3">
          <Image
            src={room.image}
            alt={room.name}
            width={800}
            height={600}
            className="object-cover w-full h-full"
            data-ai-hint={room.imageHint}
          />
        </div>
        <div className="p-6">
          <CardTitle className="font-headline">{room.name}</CardTitle>
          <CardDescription>{room.description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="space-y-4">
          <Separator />
          <p className="font-semibold text-sm">Features:</p>
          <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
            {room.features.map((feature) => (
              <div key={feature.name} className="flex items-center gap-2">
                <feature.icon className="h-4 w-4 text-accent" />
                <span>{feature.name}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex-col items-start gap-4 p-6 bg-muted/50">
        <div className="w-full flex justify-between items-center">
          <Label htmlFor={`breakfast-switch-${room.id}`} className="flex flex-col">
            <span className="font-semibold">Add Breakfast?</span>
            <span className="text-sm text-muted-foreground">
              +${room.breakfastPrice}/person
            </span>
          </Label>
          <Switch
            id={`breakfast-switch-${room.id}`}
            checked={withBreakfast}
            onCheckedChange={setWithBreakfast}
          />
        </div>
        <div className="w-full flex justify-between items-end">
          <div>
            <p className="text-sm text-muted-foreground">Total for {nights} night{nights > 1 && 's'}</p>
            <p className="text-3xl font-bold text-foreground">
              ${totalPrice.toLocaleString()}
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
            <DialogTrigger asChild>
              <Button>Book Now</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              {bookingComplete ? (
                <div className="flex flex-col items-center justify-center p-8 text-center">
                    <PartyPopper className="h-16 w-16 text-primary mb-4" />
                    <DialogTitle className="text-2xl font-headline mb-2">Booking Confirmed!</DialogTitle>
                    <DialogDescription>
                        We've sent a confirmation email with your booking details. We look forward to welcoming you!
                    </DialogDescription>
                    <DialogFooter className="mt-6">
                        <Button onClick={() => setIsDialogOpen(false)}>Done</Button>
                    </DialogFooter>
                </div>
              ) : (
                <>
                <DialogHeader>
                  <DialogTitle className="font-headline">Confirm Your Booking</DialogTitle>
                  <DialogDescription>
                    You're booking the <strong>{room.name}</strong> for <strong>{totalGuests} guest{totalGuests > 1 && 's'}</strong>.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="you@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="(123) 456-7890" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit" className="w-full" disabled={isBooking}>
                        {isBooking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isBooking ? 'Confirming...' : `Book for $${totalPrice.toLocaleString()}`}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </CardFooter>
    </Card>
  );
}
