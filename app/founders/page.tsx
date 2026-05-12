"use client";

import Link from "next/link";
import { Search, Filter, MapPin, Briefcase, Plus, MessageSquare, ChevronDown, Award } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { motion } from "framer-motion";
import { useState } from "react";

const founders = [
  {
    id: "1",
    name: "Alex Rivera",
    role: "CEO & Co-Founder",
    startup: "InnovateAI",
    location: "San Francisco, CA",
    skills: ["AI/ML", "Product", "Go-to-Market"],
    bio: "Ex-Stanford researcher building decentralized autonomous networks. Passionate about democratizing AGI.",
    lookingFor: ["Technical Co-founder", "Seed Investors"],
    verified: true,
  },
  {
    id: "2",
    name: "Sarah Chen",
    role: "CTO",
    startup: "GreenFlow",
    location: "Berlin, Germany",
    skills: ["Rust", "Blockchain", "System Architecture"],
    bio: "Former lead engineer at Ethereum. Now building sustainable supply chain infrastructure.",
    lookingFor: ["Senior Rust Engineers", "Strategic Partners"],
    verified: true,
  },
  {
    id: "3",
    name: "David Kim",
    role: "Solo Founder",
    startup: "OrbitScale",
    location: "Remote",
    skills: ["Full Stack", "Distributed Systems", "Cloud"],
    bio: "Building the next-gen cloud database for multiplayer apps. 2x YC alumni.",
    lookingFor: ["Design Co-founder", "Early Adopters"],
    verified: false,
  },
  {
    id: "4",
    name: "Elena Rodriguez",
    role: "CPO",
    startup: "NovaSynth",
    location: "New York, NY",
    skills: ["UX/UI", "Audio Engineering", "Community"],
    bio: "Creating generative audio tools for the creator economy. Previously at Spotify.",
    lookingFor: ["Growth Marketer", "Angel Investors"],
    verified: true,
  },
];

const filters = [
  "Role", "Location", "Skills", "Looking For"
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

export default function FoundersDirectoryPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex min-h-screen flex-col relative bg-background">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-500/5 via-background to-background pointer-events-none" />
      <div className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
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
              Connect with <span className="text-gradient-brand">visionaries</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Find co-founders, early hires, or investors. Build your network with the world's top builders.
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
                placeholder="Search founders by name, startup, or skills..." 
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
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2"
          >
            {founders.map((founder) => (
              <motion.div key={founder.id} variants={itemVariants}>
                <Link href={`/founders/${founder.id}`} className="block h-full group">
                  <div className="h-full rounded-3xl glass-card p-8 flex flex-col md:flex-row gap-6 relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_rgba(99,102,241,0.1)]">
                    {/* Hover Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    
                    {/* Avatar */}
                    <div className="shrink-0 relative z-10">
                      <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-600/20 border border-brand-500/30 p-1">
                        <div className="w-full h-full rounded-xl bg-background overflow-hidden relative">
                           {/* Placeholder Avatar */}
                           <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-white bg-white/5">
                             {founder.name.charAt(0)}
                           </div>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 relative z-10">
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                        <div>
                          <h3 className="text-2xl font-bold text-white group-hover:text-brand-400 transition-colors flex items-center gap-2">
                            {founder.name}
                            {founder.verified && <Award className="h-5 w-5 text-brand-400" />}
                          </h3>
                          <p className="text-brand-300 font-medium">{founder.role} <span className="text-muted-foreground font-normal">at</span> {founder.startup}</p>
                        </div>
                      </div>

                      <p className="mt-3 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {founder.bio}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {founder.skills.slice(0, 3).map((skill) => (
                          <span key={skill} className="px-3 py-1 rounded-lg bg-white/5 border border-white/5 text-xs font-medium text-white">
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4 shrink-0 text-brand-400" />
                          <span>{founder.location}</span>
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-sm font-semibold transition-colors">
                          <MessageSquare className="h-4 w-4" /> Connect
                        </button>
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
              <button className="px-4 py-2 rounded-xl text-sm font-medium text-white hover:bg-white/5 transition-colors">Next</button>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
