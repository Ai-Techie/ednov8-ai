import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ednov8Logo } from "@/components/edinov8-logo";
import { useTheme } from "@/components/theme-provider";
import {
  Brain,
  Lightbulb,
  Shield,
  Rocket,
  Users,
  CheckCircle2,
  ArrowRight,
  Sun,
  Moon,
  GraduationCap,
  Code2,
  Palette,
  CalendarDays,
  MessageCircle,
} from "lucide-react";

const phases = [
  {
    number: "01",
    title: "Foundations",
    sessions: "Sessions 1-2",
    description: "Understand what AI really is, explore real-world tools, and learn how AI thinks.",
    icon: Brain,
  },
  {
    number: "02",
    title: "Critical Thinking",
    sessions: "Sessions 3-4",
    description: "Develop entrepreneurial mindset, explore AI ethics, and learn to think critically about technology.",
    icon: Lightbulb,
  },
  {
    number: "03",
    title: "Technical Build",
    sessions: "Sessions 5-9",
    description: "Design and build your own AI-powered application using no-code tools.",
    icon: Code2,
  },
  {
    number: "04",
    title: "Launch Prep",
    sessions: "Sessions 10-12",
    description: "Create branding, prepare your pitch, and present your innovation on Demo Day.",
    icon: Rocket,
  },
];

const benefits = [
  "Understand AI deeply, not just use it, but think critically about it",
  "Build a real AI-powered project from scratch",
  "Develop entrepreneurial and innovation skills",
  "Create a portfolio for university and scholarship applications",
  "Learn AI safety and responsible technology use",
  "One-on-one mentorship tailored to your pace",
];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b border-border/50 sticky top-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Ednov8Logo size={28} />
            <span className="font-semibold text-sm" data-testid="text-nav-brand">EDNOV8 AI</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <a
              href="https://api.whatsapp.com/send?phone=2347065800364&text=Hello%2C%20I'm%20interested%20in%20the%20EDNOV8%20AI%20Mentorship%20Program."
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="sm" data-testid="button-nav-chat">
                <MessageCircle className="w-3 h-3 mr-1" />
                Chat with Us
              </Button>
            </a>
            <Link href="/admin">
              <Button size="sm" variant="ghost" data-testid="button-nav-admin">Admin</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <Badge variant="secondary" className="mb-6" data-testid="badge-program-type">
            <GraduationCap className="w-3 h-3 mr-1" />
            One-on-One Mentorship
          </Badge>
          <h1 className="text-xl font-bold tracking-tight mb-4" data-testid="text-hero-title">
            Teach your child to think critically with AI and build real innovations
          </h1>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto text-left" data-testid="text-hero-description">
            EDNOV8 AI is a 12-session mentorship program for secondary school students who want to understand artificial intelligence, develop entrepreneurial thinking, and build AI-powered projects they can showcase to universities and scholarship committees.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <a
              href="https://api.whatsapp.com/send?phone=2347065800364&text=Hello%2C%20I'm%20interested%20in%20the%20EDNOV8%20AI%20Mentorship%20Program.%20I'd%20like%20to%20learn%20more."
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" data-testid="button-hero-chat">
                <MessageCircle className="w-4 h-4 mr-2" />
                Chat with Us
              </Button>
            </a>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => document.getElementById("curriculum")?.scrollIntoView({ behavior: "smooth" })}
              data-testid="button-hero-curriculum"
            >
              View Curriculum
            </Button>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-y border-border/50 py-10 px-6 bg-card">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "12", label: "Sessions" },
            { value: "Secondary", label: "School Level" },
            { value: "1:1", label: "Mentorship" },
            { value: "No-Code", label: "App Building" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-lg font-bold text-foreground" data-testid={`text-stat-${stat.label.toLowerCase().replace(/[^a-z0-9]/g, '')}`}>{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Curriculum Overview */}
      <section id="curriculum" className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-bold mb-2 text-center" data-testid="text-curriculum-heading">Program Phases</h2>
          <p className="text-muted-foreground mb-10 text-center max-w-xl mx-auto">
            A structured 12-session journey from understanding AI to launching your own innovation.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {phases.map((phase) => (
              <Card key={phase.number} className="relative" data-testid={`card-phase-${phase.number}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <phase.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold">{phase.title}</span>
                        <Badge variant="outline" className="text-xs">{phase.sessions}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{phase.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 px-6 bg-card border-y border-border/50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-lg font-bold mb-2 text-center" data-testid="text-benefits-heading">What Students Gain</h2>
          <p className="text-muted-foreground mb-8 text-center">
            Every student leaves with skills, a portfolio, and confidence.
          </p>
          <div className="grid gap-3">
            {benefits.map((benefit, i) => (
              <div key={i} className="flex items-start gap-3 text-sm" data-testid={`text-benefit-${i}`}>
                <CheckCircle2 className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deliverables */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-bold mb-2 text-center">What Each Student Receives</h2>
          <p className="text-muted-foreground mb-10 text-center max-w-xl mx-auto">
            Tangible outcomes your child can use for their academic and professional future.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                icon: Palette,
                title: "AI Innovation Portfolio",
                description: "Project documentation, AI reasoning exercises, and research notes, ready for university applications.",
              },
              {
                icon: Rocket,
                title: "Launched AI Project",
                description: "A working AI-powered application built, tested, and deployed by the student.",
              },
              {
                icon: Users,
                title: "Final Presentation",
                description: "Students present their AI solution, building confidence and communication skills.",
              },
            ].map((item) => (
              <Card key={item.title}>
                <CardContent className="p-5 text-center">
                  <div className="w-10 h-10 rounded-md bg-accent/10 flex items-center justify-center mx-auto mb-3">
                    <item.icon className="w-5 h-5 text-accent" />
                  </div>
                  <h3 className="font-semibold text-sm mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="py-16 px-6 bg-card border-y border-border/50">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-lg font-bold mb-2">Requirements</h2>
          <p className="text-muted-foreground mb-8">
            Everything your child needs to get started.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            {[
              { icon: Shield, label: "Ages 13+" },
              { icon: Code2, label: "Laptop or tablet with internet" },
              { icon: Brain, label: "Free Google account for AI tools" },
            ].map((req) => (
              <div key={req.label} className="flex flex-col items-center gap-2 p-4">
                <req.icon className="w-5 h-5 text-muted-foreground" />
                <span>{req.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-lg font-bold mb-3">Ready to Start?</h2>
          <p className="text-muted-foreground mb-6">
            Give your child a head start in the AI-driven future. Spaces are limited for personalized one-on-one mentorship.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <a
              href="https://api.whatsapp.com/send?phone=2347065800364&text=Hello%2C%20I'm%20interested%20in%20the%20EDNOV8%20AI%20Mentorship%20Program.%20I'd%20like%20to%20learn%20more."
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" data-testid="button-cta-chat">
                <MessageCircle className="w-4 h-4 mr-2" />
                Chat with Us
              </Button>
            </a>
            <Link href="/book">
              <Button size="lg" variant="secondary" data-testid="button-cta-book">
                <CalendarDays className="w-4 h-4 mr-2" />
                Book a Session
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-6 text-center text-sm text-muted-foreground">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Ednov8Logo size={20} />
            <span>EDNOV8 AI Mentorship Program</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Lagos, Nigeria</span>
            <span>|</span>
            <a
              href="https://www.perplexity.ai/computer"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Created with Perplexity Computer
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
