"use client";

import Link from "next/link";
import { Search, Filter, Rocket, MapPin, Users, ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { motion } from "framer-motion";
import { useState } from "react";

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
  {
    id: "5",
    name: "OrbitScale",
    description: "Cloud-native database for real-time multiplayer applications and games.",
    category: "Developer Tools",
    stage: "Series B",
    location: "Remote",
    teamSize: "50-100",
    hiring: true,
  },
  {
    id: "6",
    name: "NovaSynth",
    description: "Generative audio platform for creators, musicians, and game developers.",
    category: "Creator Economy",
    stage: "Seed",
    location: "New York, NY",
    teamSize: "1-10",
    hiring: false,
  }
];

const filters = [
  "Industry", "Stage", "Location", "Funding", "Team Size"
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function StartupsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex min-h-screen flex-col relative bg-background">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-500/10 via-background to-background pointer-events-none" />
      <div className="absolute top-[-200px] right-[-100px] w-[600px] h-[600px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mb-16"
          >
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 text-white">
              Discover the next <span className="text-gradient-brand">big thing</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Browse through thousands of startups building the future across every industry. Join early, invest, or find inspiration.
            </p>
          </motion.div>

          {/* Search & Filters */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col lg:flex-row gap-4 mb-12"
          >
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
              <Input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-14 h-16 rounded-2xl glass-panel border-white/10 text-lg text-white placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-brand-500 transition-all" 
                placeholder="Search startups by name, keyword, or industry..." 
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar items-center">
              {filters.map((filter) => (
                <button 
                  key={filter} 
                  className="flex items-center gap-2 h-16 px-6 rounded-2xl glass-panel border border-white/5 hover:border-white/20 hover:bg-white/5 text-sm font-medium text-white whitespace-nowrap transition-all interactive-scale"
                >
                  {filter} <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Grid */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {startups.map((startup) => (
              <motion.div key={startup.id} variants={itemVariants}>
                <Link href={`/startups/${startup.id}`} className="block h-full group">
                  <div className="h-full rounded-3xl glass-card p-8 flex flex-col relative overflow-hidden">
                    {/* Hover Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    
                    <div className="flex items-start justify-between relative z-10">
                      <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-brand-500/20 group-hover:border-brand-500/30 transition-all duration-300">
                        <Rocket className="h-6 w-6 text-muted-foreground group-hover:text-brand-400 transition-colors" />
                      </div>
                      {startup.hiring && (
                        <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400 border border-green-500/20">
                          Hiring
                        </span>
                      )}
                    </div>
                    
                    <div className="mt-6 flex-1 relative z-10">
                      <h3 className="text-2xl font-bold text-white group-hover:text-brand-400 transition-colors">{startup.name}</h3>
                      <p className="mt-2 text-xs font-semibold text-brand-400 uppercase tracking-wider">{startup.category}</p>
                      <p className="mt-4 text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                        {startup.description}
                      </p>
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/5 grid grid-cols-2 gap-4 relative z-10">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 shrink-0" />
                        <span className="truncate">{startup.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4 shrink-0" />
                        <span>{startup.teamSize}</span>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between relative z-10">
                      <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-muted-foreground">
                        {startup.stage} Stage
                      </span>
                      <div className="flex items-center text-sm font-medium text-white group-hover:text-brand-400 transition-colors">
                        View Profile <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-20 flex justify-center"
          >
            <div className="flex gap-2">
              <button disabled className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground opacity-50 cursor-not-allowed">Previous</button>
              <button className="h-10 w-10 rounded-xl bg-brand-600 text-white font-medium flex items-center justify-center shadow-lg shadow-brand-500/20">1</button>
              <button className="h-10 w-10 rounded-xl hover:bg-white/5 text-muted-foreground font-medium flex items-center justify-center transition-colors">2</button>
              <button className="h-10 w-10 rounded-xl hover:bg-white/5 text-muted-foreground font-medium flex items-center justify-center transition-colors">3</button>
              <button className="px-4 py-2 rounded-xl text-sm font-medium text-white hover:bg-white/5 transition-colors">Next</button>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
