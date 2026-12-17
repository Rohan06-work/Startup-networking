"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Search, Loader2, Sparkles, User } from "lucide-react"
import { searchProfilesSemantically } from "@/lib/actions/ai.actions"
import { Badge } from "@/components/ui/badge"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

export function CommandPalette() {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [semanticResults, setSemanticResults] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  // Debounced search logic for pgvector semantic lookup
  React.useEffect(() => {
    if (!query.trim() || query.length < 3) {
      setSemanticResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await searchProfilesSemantically(query)
        if (res.data) {
          setSemanticResults(res.data)
        }
      } catch (err) {
        console.error("Command palette semantic search failed:", err)
      } finally {
        setLoading(false)
      }
    }, 450) // 450ms debounce

    return () => clearTimeout(delayDebounceFn)
  }, [query])

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false)
    setQuery("")
    command()
  }, [])

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-xl border border-border/40 bg-background/50 px-3 py-1.5 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-muted/50 hover:text-foreground md:w-64"
      >
        <Search className="h-4 w-4" />
        <span>Quick search...</span>
        <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center gap-1 rounded border border-border/50 bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput 
          placeholder="Type a command or search founders semantically (e.g. 'Fintech seed founder')..." 
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {loading && (
            <div className="flex items-center justify-center py-6 gap-2 text-xs font-black text-muted-foreground uppercase tracking-wider">
              <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
              Searching Ecosystem...
            </div>
          )}
          
          <CommandEmpty>No results found.</CommandEmpty>

          {/* Semantic Search Matches (Dynamic Vector Results) */}
          {semanticResults.length > 0 && (
            <>
              <CommandGroup heading="Ecosystem Matches (AI)">
                {semanticResults.map((profile) => (
                  <CommandItem
                    key={profile.id}
                    onSelect={() => runCommand(() => router.push(`/dashboard/founders/${profile.username}`))}
                    className="flex items-center justify-between py-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg overflow-hidden border border-border flex items-center justify-center bg-slate-50 text-muted-foreground">
                        {profile.avatar_url ? (
                          <img src={profile.avatar_url} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <User className="h-4 w-4" />
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-foreground leading-none">{profile.full_name}</p>
                        <p className="text-[10px] text-muted-foreground mt-1 truncate max-w-xs">{profile.bio}</p>
                      </div>
                    </div>
                    <Badge variant="outline" size="sm" className="border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center gap-0.5">
                      <Sparkles className="h-3 w-3" /> {Math.round(profile.similarity * 100)}% Match
                    </Badge>
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          <CommandGroup heading="Platform Features">
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/founders"))}>
              Founders Directory
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/startups"))}>
              Startups & Portfolios
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/jobs"))}>
              Jobs & Recruiting
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/events"))}>
              Events & Networking
            </CommandItem>
          </CommandGroup>
          
          <CommandSeparator />
          
          <CommandGroup heading="AI Tools">
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/ai-shipyard"))}>
              AI Shipyard
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/pitch-validator"))}>
              Pitch Validator
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/ai-tools"))}>
              More AI Tools
            </CommandItem>
          </CommandGroup>
          
          <CommandSeparator />
          
          <CommandGroup heading="Admin">
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/admin"))}>
              Admin Dashboard
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/admin?tab=analytics"))}>
              Analytics
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/dashboard/settings"))}>
              Settings
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
