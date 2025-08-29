"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addDays, format, differenceInCalendarDays } from "date-fns";
import type { DateRange } from "react-day-picker";
import { CalendarIcon, Users, Lightbulb, Loader2, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { roomTypes } from "@/lib/data";
import { getRatePlanSuggestion } from "@/app/actions";
import type { SuggestRatePlanOutput } from "@/ai/flows/rate-plan-suggestion";
import RoomCard from "@/components/room-card";

const formSchema = z
  .object({
    dates: z.object({
      from: z.date({ required_error: "Check-in date is required." }),
      to: z.date({ required_error: "Check-out date is required." }),
    }),
    adults: z.coerce.number().min(1, "At least one adult is required."),
    children: z.coerce.number().min(0),
  })
  .refine((data) => data.dates.from < data.dates.to, {
    message: "Check-out date must be after check-in date.",
    path: ["dates"],
  });

type FormValues = z.infer<typeof formSchema>;
type SearchParams = FormValues & { nights: number };

export default function BookingInterface() {
  const [suggestion, setSuggestion] = React.useState<SuggestRatePlanOutput | null>(null);
  const [suggestionLoading, setSuggestionLoading] = React.useState(false);
  const [searchParams, setSearchParams] = React.useState<SearchParams | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dates: {
        from: new Date(),
        to: addDays(new Date(), 1),
      },
      adults: 2,
      children: 0,
    },
  });

  const watchedValues = form.watch();

  React.useEffect(() => {
    const subscription = form.watch((value, { name, type }) => {
      if (type === 'change') {
        handleSubmit(form.getValues());
      }
    });
    handleSubmit(form.getValues()); // Initial submit
    return () => subscription.unsubscribe();
  }, [form.watch]);


  const handleSubmit = async (values: FormValues) => {
    const result = formSchema.safeParse(values);
    if (result.success) {
      const { dates, adults, children } = result.data;
      const nights = differenceInCalendarDays(dates.to, dates.from);
      if (nights > 0) {
        setSearchParams({ ...result.data, nights });
        setSuggestionLoading(true);
        const aiResult = await getRatePlanSuggestion({
          checkInDate: format(dates.from, "yyyy-MM-dd"),
          checkOutDate: format(dates.to, "yyyy-MM-dd"),
          adults,
          children,
        });
        if (aiResult.success) {
          setSuggestion(aiResult.data);
        } else {
          setSuggestion(null);
        }
        setSuggestionLoading(false);
      }
    } else {
      setSearchParams(null);
      setSuggestion(null);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <Users className="text-primary" />
            Plan Your Perfect Stay
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(form.getValues()); }} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                Check-in / Check-out
              </label>
              <Controller
                name="dates"
                control={form.control}
                render={({ field, fieldState }) => (
                  <>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          id="date"
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !field.value.from && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value?.from ? (
                            field.value.to ? (
                              <>
                                {format(field.value.from, "LLL dd, y")} -{" "}
                                {format(field.value.to, "LLL dd, y")}
                              </>
                            ) : (
                              format(field.value.from, "LLL dd, y")
                            )
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={field.value?.from}
                          selected={field.value as DateRange}
                          onSelect={field.onChange}
                          numberOfMonths={2}
                          disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        />
                      </PopoverContent>
                    </Popover>
                    {fieldState.error && <p className="text-sm text-destructive mt-1">{fieldState.error.message}</p>}
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="adults" className="block text-sm font-medium text-muted-foreground mb-1">Adults</label>
                <Controller
                  name="adults"
                  control={form.control}
                  render={({ field }) => (
                    <div className="flex items-center border rounded-md">
                      <Button type="button" variant="ghost" size="icon" className="h-10" onClick={() => field.onChange(Math.max(1, field.value - 1))}><Minus className="w-4 h-4"/></Button>
                      <input {...field} id="adults" type="number" className="w-full text-center bg-transparent border-0 focus:ring-0" />
                      <Button type="button" variant="ghost" size="icon" className="h-10" onClick={() => field.onChange(field.value + 1)}><Plus className="w-4 h-4"/></Button>
                    </div>
                  )}
                />
              </div>

              <div>
                <label htmlFor="children" className="block text-sm font-medium text-muted-foreground mb-1">Children</label>
                <Controller
                  name="children"
                  control={form.control}
                  render={({ field }) => (
                     <div className="flex items-center border rounded-md">
                      <Button type="button" variant="ghost" size="icon" className="h-10" onClick={() => field.onChange(Math.max(0, field.value - 1))}><Minus className="w-4 h-4"/></Button>
                      <input {...field} id="children" type="number" className="w-full text-center bg-transparent border-0 focus:ring-0" />
                      <Button type="button" variant="ghost" size="icon" className="h-10" onClick={() => field.onChange(field.value + 1)}><Plus className="w-4 h-4"/></Button>
                    </div>
                  )}
                />
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
      
      {suggestionLoading && (
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Asking our AI expert for advice...</span>
        </div>
      )}
      
      {suggestion && !suggestionLoading && (
        <Alert className="bg-accent/20 border-accent/50">
          <Lightbulb className="h-4 w-4 text-accent-foreground" />
          <AlertTitle className="font-headline text-accent-foreground">Smart Suggestion</AlertTitle>
          <AlertDescription className="text-accent-foreground/90">
            For your stay, we recommend the "<strong>{suggestion.suggestedRatePlan}</strong>" option. {suggestion.reason}
          </AlertDescription>
        </Alert>
      )}

      {searchParams && (
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-center font-headline">Available Rooms</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {roomTypes.map((room) => (
              <RoomCard 
                key={room.id}
                room={room}
                searchParams={searchParams}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
