import { Link } from "wouter";
import { Sprout, CheckCircle2, CloudRain, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between border-b">
        <div className="flex items-center gap-2 text-primary font-bold text-xl">
          <Sprout className="w-6 h-6" />
          FarmAssist Plus
        </div>
        <div className="space-x-4">
          <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors" data-testid="link-login">Log in</Link>
          <Link href="/register" data-testid="link-register">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Sprout className="w-4 h-4" />
            Precision Agriculture
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-foreground">
            A Field Expert in Your Pocket
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            AI-powered disease detection, weather forecasting, and actionable insights to protect your harvest and maximize yield.
          </p>
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" data-testid="hero-btn-start">
              <Button size="lg" className="w-full sm:w-auto text-lg px-8 h-14">Start Free Trial</Button>
            </Link>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full text-left">
          <div className="p-6 rounded-2xl bg-card border shadow-sm">
            <CheckCircle2 className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-lg font-bold mb-2">Instant Disease Detection</h3>
            <p className="text-muted-foreground">Snap a photo of a leaf and get instant AI analysis of crop diseases, severity, and treatment recommendations.</p>
          </div>
          <div className="p-6 rounded-2xl bg-card border shadow-sm">
            <CloudRain className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-lg font-bold mb-2">Micro-Climate Forecasts</h3>
            <p className="text-muted-foreground">Hyper-local weather data and 7-day forecasting designed specifically for agricultural planning.</p>
          </div>
          <div className="p-6 rounded-2xl bg-card border shadow-sm">
            <LineChart className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-lg font-bold mb-2">Yield Analytics</h3>
            <p className="text-muted-foreground">Track historical data, monitor risk distributions, and make data-driven decisions for your farm.</p>
          </div>
        </div>
      </main>
    </div>
  );
}