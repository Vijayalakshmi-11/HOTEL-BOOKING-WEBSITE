import { Hotel } from 'lucide-react';

export default function Header() {
  return (
    <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Hotel className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-bold text-foreground font-headline">
              Dynamic Stay
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
}
