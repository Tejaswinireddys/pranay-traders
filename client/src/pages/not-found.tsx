import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-36">
      <h1 className="max-w-3xl font-headline text-6xl font-extrabold uppercase leading-[0.9] sm:text-8xl">
        We can't find that page
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
        The link may be old or mistyped. Head back to the home page, or go
        straight to our charcoal grades.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg" className="font-semibold">
          <Link href="/" data-testid="link-404-home">
            Back to home <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="font-semibold">
          <Link href="/products">See the grades</Link>
        </Button>
      </div>
    </section>
  );
}
