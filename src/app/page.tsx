import Header from '@/components/header';
import BookingInterface from '@/components/booking-interface';

export default function Home() {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <Header />
      <main className="flex-1 w-full">
        <BookingInterface />
      </main>
      <footer className="py-6 text-center text-muted-foreground text-sm">
        <p>Dynamic Stay &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
