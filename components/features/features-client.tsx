"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { FeatureItem, CATEGORIES, FEATURES } from "./features-data";
import { FeaturesHero } from "./FeaturesHero";
import { FeatureCard } from "./FeatureCard";
import { FeaturesSynergyPlayground } from "./FeaturesSynergyPlayground";
import { FeaturesIntegrations } from "./FeaturesIntegrations";
import { FeaturesComparisonTable } from "./FeaturesComparisonTable";
import { FeaturesFAQ } from "./FeaturesFAQ";
import { FeaturesCTA } from "./FeaturesCTA";
import { FeatureDetailModal } from "./FeatureDetailModal";

export function FeaturesClient() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeModalFeature, setActiveModalFeature] = useState<FeatureItem | null>(null);

  const filteredFeatures = useMemo(() => {
    return FEATURES.filter((item) => {
      const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.fullDesc.toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: FEATURES.length };
    FEATURES.forEach((f) => {
      counts[f.category] = (counts[f.category] || 0) + 1;
    });
    return counts;
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground relative overflow-hidden">
      {/* GPU-friendly Radial Background Wash */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0 bg-gradient-to-b from-slate-50 via-blue-50/40 to-violet-50/30 dark:from-zinc-950 dark:via-blue-950/20 dark:to-violet-950/10"
          style={{
            backgroundImage: [
              "radial-gradient(520px 420px at 12% 18%, rgba(59,130,246,0.10), transparent 70%)",
              "radial-gradient(480px 420px at 88% 50%, rgba(139,92,246,0.10), transparent 70%)",
              "radial-gradient(460px 380px at 28% 82%, rgba(16,185,129,0.08), transparent 70%)",
            ].join(", "),
          }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1 pt-28 sm:pt-36 pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FeaturesHero
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            categoryCounts={categoryCounts}
          />

          {/* Feature Cards Grid */}
          <div className="mb-24">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {selectedCategory === "all"
                    ? "All Platform Capabilities"
                    : CATEGORIES.find((c) => c.id === selectedCategory)?.label}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground font-semibold mt-1">
                  Showing {filteredFeatures.length} of {FEATURES.length} features
                </p>
              </div>
              {searchQuery && (
                <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")} className="text-xs font-bold">
                  Clear Search
                </Button>
              )}
            </div>

            {filteredFeatures.length === 0 ? (
              <div className="text-center py-20 rounded-3xl border border-dashed border-border bg-card/40 p-8">
                <Search className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                <h3 className="text-lg font-bold">No matching features found</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Try adjusting your search keyword or selected category filter.
                </p>
                <Button
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                  className="mt-4 rounded-xl font-bold text-xs"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredFeatures.map((feature) => (
                  <FeatureCard key={feature.id} feature={feature} onPreview={setActiveModalFeature} />
                ))}
              </div>
            )}
          </div>

          <FeaturesSynergyPlayground />

          {/* Platform Visual Gallery */}
          <section className="my-20 space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-primary">
                  Visual Architecture
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                  Inside the Execution OS
                </h2>
              </div>
              <Link href="/resources" className="text-xs font-black uppercase tracking-wider text-primary hover:underline">
                Open Value Hub &rarr;
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: "Runway & Dilution Studio", img: "/images/arch-runway.png", href: "/dashboard/runway" },
                { title: "Synergy Matching Engine", img: "/images/arch-synergy.png", href: "/dashboard/discover" },
                { title: "Hiring Room Kanban", img: "/images/stitch/stitch_hiring_room.jpg", href: "/dashboard/recruiting" },
                { title: "Warm Intro Network Map", img: "/images/arch-network.png", href: "/dashboard/network-map" },
              ].map((card) => (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group overflow-hidden rounded-2xl border border-border/80 bg-card/95 shadow-soft transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    <Image
                      src={card.img}
                      alt={card.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-black text-foreground group-hover:text-primary transition-colors">{card.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <FeaturesIntegrations />
          <FeaturesComparisonTable />
          <FeaturesFAQ />
          <FeaturesCTA />
        </div>
      </main>

      <Footer />

      <FeatureDetailModal feature={activeModalFeature} onClose={() => setActiveModalFeature(null)} />

      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes feat-float {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-25px) scale(1.04); }
        }
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `,
        }}
      />
    </div>
  );
}
