
import Link from "next/link";
import { Search, Filter, Rocket, MapPin, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

const startups = [
  {
    id: "1",
    name: "InnovateAI",
    description: "Building the next generation of neural processing for decentralized autonomous networks.",
    category: "Artificial Intelligence",
    stage: "Seed",
    location: "San Francisco, CA",
    teamSize: "10-20",
    hiring: true,
  },
  {
    id: "2",
    name: "GreenFlow",
    description: "Sustainable supply chain management platform using blockchain for transparency.",
    category: "SaaS",
    stage: "Series A",
    location: "Berlin, Germany",
    teamSize: "20-50",
    hiring: true,
  },
  {
    id: "3",
    name: "FinNexus",
    description: "Unified financial infrastructure for cross-border B2B payments and settlements.",
    category: "Fintech",
    stage: "Pre-seed",
    location: "London, UK",
    teamSize: "1-10",
    hiring: false,
  },
  {
    id: "4",
    name: "HealthSync",
    description: "AI-powered patient monitoring system for rural healthcare providers.",
    category: "Healthtech",
    stage: "Seed",
    location: "Bangalore, India",
    teamSize: "5-15",
    hiring: true,
  },
];

const filters = [
  "Industry", "Stage", "Location", "Funding", "Team Size"
];

export default function StartupsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="max-w-3xl mb-12">
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight mb-4">
              Discover the next big thing
            </h1>
            <p className="text-xl text-muted-foreground">
              Browse through thousands of startups building the future across every industry.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col lg:flex-row gap-4 mb-12">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                className="pl-12 h-14 rounded-2xl bg-muted/50 border-none text-lg" 
                placeholder="Search startups by name, keyword, or industry..." 
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0">
              {filters.map((filter) => (
                <Button key={filter} variant="outline" className="h-14 px-6 rounded-2xl bg-background/50 whitespace-nowrap">
                  {filter} <Filter className="ml-2 h-4 w-4" />
                </Button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {startups.map((startup) => (
              <Link key={startup.id} href={`/startups/${startup.id}`} className="group">
                <div className="h-full rounded-3xl border bg-card p-8 transition-all hover:shadow-2xl hover:-translate-y-2 glass-dark">
                  <div className="flex items-start justify-between">
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                      <Rocket className="h-8 w-8 text-primary group-hover:text-primary-foreground transition-colors" />
                    </div>
                    {startup.hiring && (
                      <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-500 border border-green-500/20">
                        Hiring
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-8">
                    <h3 className="text-2xl font-bold">{startup.name}</h3>
                    <p className="mt-1 text-sm font-medium text-primary uppercase tracking-wider">{startup.category}</p>
                    <p className="mt-4 text-muted-foreground line-clamp-3 leading-relaxed">
                      {startup.description}
                    </p>
                  </div>

                  <div className="mt-8 pt-8 border-t grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {startup.location}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {startup.teamSize} members
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-sm font-semibold px-3 py-1 rounded-lg bg-muted">{startup.stage} Stage</span>
                    <Button variant="ghost" size="sm" className="group/btn">
                      View Profile <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-16 flex justify-center">
            <div className="flex gap-2">
              <Button variant="outline" disabled>Previous</Button>
              <Button variant="outline" className="bg-primary text-primary-foreground">1</Button>
              <Button variant="outline">2</Button>
              <Button variant="outline">3</Button>
              <Button variant="outline">Next</Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
