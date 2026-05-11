import Link from "next/link";
import { Search, MapPin, Briefcase, DollarSign, Clock, Filter, ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

const jobs = [
  {
    id: "1",
    title: "Senior Frontend Engineer",
    startup: "InnovateAI",
    location: "Remote",
    salary: "$140k - $190k",
    equity: "0.1% - 0.5%",
    type: "Full-time",
    category: "Engineering",
    posted: "2 hours ago",
    featured: true,
  },
  {
    id: "2",
    title: "Product Designer",
    startup: "GreenFlow",
    location: "Berlin / Remote",
    salary: "€70k - €100k",
    equity: "0.05% - 0.2%",
    type: "Full-time",
    category: "Design",
    posted: "5 hours ago",
    featured: false,
  },
  {
    id: "3",
    title: "AI Research Scientist",
    startup: "InnovateAI",
    location: "San Francisco",
    salary: "$180k - $250k",
    equity: "0.2% - 1.0%",
    type: "Full-time",
    category: "Research",
    posted: "1 day ago",
    featured: true,
  },
  {
    id: "4",
    title: "Growth Marketer",
    startup: "FinNexus",
    location: "Remote",
    salary: "$90k - $130k",
    equity: "0.1% - 0.3%",
    type: "Full-time",
    category: "Marketing",
    posted: "2 days ago",
    featured: false,
  },
];

const filters = [
  "Job Function", "Location", "Salary Range", "Equity", "Experience Level"
];

export default function JobsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="max-w-3xl mb-12">
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight mb-4">
              Find your next <span className="brand-gradient">mission</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Discover roles at the world's most innovative startups. 
              Work on problems that matter.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col lg:flex-row gap-4 mb-12">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                className="pl-12 h-14 rounded-2xl bg-muted/50 border-none text-lg" 
                placeholder="Search jobs, skills, or startups..." 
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

          {/* Job List */}
          <div className="space-y-6">
            {jobs.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="block group">
                <div className={`relative overflow-hidden rounded-3xl border p-8 transition-all hover:shadow-2xl hover:-translate-y-1 glass-dark ${job.featured ? 'border-primary/30 ring-1 ring-primary/20' : 'bg-card'}`}>
                  {job.featured && (
                    <div className="absolute top-0 right-0 px-4 py-1.5 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest rounded-bl-2xl">
                      Featured
                    </div>
                  )}
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center shrink-0">
                        <Briefcase className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold group-hover:text-primary transition-colors">{job.title}</h3>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2">
                          <p className="font-semibold text-primary">{job.startup}</p>
                          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" /> {job.location}
                          </span>
                          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <DollarSign className="h-4 w-4" /> {job.salary}
                          </span>
                          <span className="flex items-center gap-1.5 text-sm font-medium text-green-500">
                            <Zap className="h-4 w-4" /> {job.equity} Equity
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between md:flex-col md:items-end gap-4">
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" /> {job.posted}
                      </span>
                      <Button className="rounded-full px-8 group-hover:scale-105 transition-transform">
                        Apply Now <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-8 pt-8 border-t flex flex-wrap gap-2">
                    {["Remote", "Equity", "Series A", "Node.js", "React"].map((tag) => (
                      <span key={tag} className="px-3 py-1 rounded-full bg-muted/50 text-xs font-medium border">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* More CTA */}
          <div className="mt-16 p-12 rounded-3xl border border-dashed border-muted-foreground/30 text-center">
            <h3 className="text-2xl font-bold mb-4">Don't see your dream role?</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Follow your favorite startups to get notified the moment they post a new opening.
            </p>
            <Button variant="outline" className="rounded-full px-8">Browse All Startups</Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
