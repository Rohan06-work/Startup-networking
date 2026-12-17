"use client";

import React, { useState, useTransition } from "react";
import { 
  BookOpen, 
  Sparkles, 
  Trash2, 
  Edit3, 
  PlusCircle, 
  Wand2, 
  Check, 
  Loader2, 
  AlertCircle 
} from "lucide-react";
import { createBlogPost, updateBlogPost, deleteBlogPost, generateBlogPostAI } from "@/lib/actions/blog.actions";

interface AdminBlogManagerProps {
  initialBlogs: any[];
}

export function AdminBlogManager({ initialBlogs }: AdminBlogManagerProps) {
  const [blogs, setBlogs] = useState<any[]>(initialBlogs);
  const [activeTab, setActiveTab] = useState<"list" | "create" | "ai">("list");
  const [isPending, startTransition] = useTransition();

  // Form State
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Hiring");
  const [author, setAuthor] = useState("StartupSync Team");
  const [readTime, setReadTime] = useState("5 min read");
  const [excerpt, setExcerpt] = useState("");
  const [paragraphs, setParagraphs] = useState("");

  // AI Prompt State
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);

  // Status message state
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const categories = [
    "Hiring", "Startup Growth", "AI Tools", "Fundraising", "Remote Work", "Founder Stories"
  ];

  const triggerStatus = (type: "success" | "error", text: string) => {
    setStatus({ type, text });
    setTimeout(() => setStatus(null), 5000);
  };

  const handleEditClick = (blog: any) => {
    setEditId(blog.id);
    setTitle(blog.title);
    setCategory(blog.category || "Hiring");
    setAuthor(blog.author || "StartupSync Team");
    setReadTime(blog.read_time || "5 min read");
    setExcerpt(blog.excerpt || "");
    
    // Check if content is array or string
    const contentText = Array.isArray(blog.content) 
      ? blog.content.join("\n\n") 
      : (blog.content || "");
    setParagraphs(contentText);
    
    setActiveTab("create");
    triggerStatus("success", `Editing post: "${blog.title.slice(0, 20)}..."`);
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setTitle("");
    setCategory("Hiring");
    setAuthor("StartupSync Team");
    setReadTime("5 min read");
    setExcerpt("");
    setParagraphs("");
  };

  const handleDelete = async (id: string, titleStr: string) => {
    if (!window.confirm(`Are you sure you want to delete "${titleStr}"?`)) return;

    startTransition(async () => {
      const res = await deleteBlogPost(id);
      if (res.error) {
        triggerStatus("error", res.error);
      } else {
        setBlogs(prev => prev.filter(b => b.id !== id));
        triggerStatus("success", "Blog post deleted successfully.");
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !excerpt.trim() || !paragraphs.trim()) {
      triggerStatus("error", "Please fill in all required fields.");
      return;
    }

    const contentArray = paragraphs
      .split("\n\n")
      .map(p => p.trim())
      .filter(p => p.length > 0);

    const payload = {
      title,
      excerpt,
      category,
      author,
      readTime,
      content: contentArray,
    };

    startTransition(async () => {
      if (editId) {
        // Update Action
        const res = await updateBlogPost(editId, payload);
        if (res.error) {
          triggerStatus("error", res.error);
        } else if (res.data) {
          // Re-map format matching table
          const updatedPost = {
            id: res.data.id,
            title: res.data.title,
            excerpt: res.data.excerpt,
            category: res.data.category,
            author: res.data.author,
            read_time: res.data.readTime,
            content: res.data.content,
            created_at: new Date().toISOString(),
          };
          setBlogs(prev => prev.map(b => b.id === editId ? updatedPost : b));
          triggerStatus("success", "Blog post updated successfully.");
          handleCancelEdit();
          setActiveTab("list");
        }
      } else {
        // Create Action
        const res = await createBlogPost(payload);
        if (res.error) {
          triggerStatus("error", res.error);
        } else if (res.data) {
          const newPost = {
            id: res.data.id,
            title: res.data.title,
            excerpt: res.data.excerpt,
            category: res.data.category,
            author: res.data.author,
            read_time: res.data.readTime,
            content: res.data.content,
            created_at: new Date().toISOString(),
          };
          setBlogs(prev => [newPost, ...prev]);
          triggerStatus("success", "Blog post created successfully.");
          handleCancelEdit();
          setActiveTab("list");
        }
      }
    });
  };

  const handleAIGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) {
      triggerStatus("error", "Please enter a topic for the AI.");
      return;
    }

    setAiGenerating(true);
    triggerStatus("success", "Consulting AI assistant, drafting content...");

    try {
      const res = await generateBlogPostAI(aiPrompt);
      if (res.error) {
        triggerStatus("error", res.error);
      } else if (res.data) {
        setTitle(res.data.title);
        setCategory(res.data.category);
        setAuthor(res.data.author);
        setReadTime(res.data.readTime);
        setExcerpt(res.data.excerpt);
        setParagraphs(res.data.content.join("\n\n"));
        
        setAiPrompt("");
        setActiveTab("create");
        triggerStatus("success", "Draft generated! Review, edit, and click publish.");
      }
    } catch (err: any) {
      triggerStatus("error", err.message || "An unexpected AI error occurred.");
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Alert Banner */}
      {status && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 animate-rise-in ${
          status.type === "success" 
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
            : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
        }`}>
          {status.type === "success" ? <Check className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
          <p className="text-sm font-semibold">{status.text}</p>
        </div>
      )}

      {/* Tabs Row */}
      <div className="flex border-b border-border/80 gap-6">
        <button 
          onClick={() => setActiveTab("list")}
          className={`pb-3 font-semibold text-sm transition-all relative ${
            activeTab === "list" 
              ? "text-primary border-b-2 border-primary" 
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Active Blogs ({blogs.length})
        </button>
        <button 
          onClick={() => setActiveTab("create")}
          className={`pb-3 font-semibold text-sm transition-all relative ${
            activeTab === "create" 
              ? "text-primary border-b-2 border-primary" 
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {editId ? "Edit Draft" : "Add New Blog"}
        </button>
        <button 
          onClick={() => setActiveTab("ai")}
          className={`pb-3 font-semibold text-sm transition-all flex items-center gap-2 relative ${
            activeTab === "ai" 
              ? "text-primary border-b-2 border-primary" 
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
          AI Draft Assistant
        </button>
      </div>

      {/* Active Tab Contents */}
      {activeTab === "list" && (
        <div className="space-y-4">
          {blogs.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-border">
              <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No blog posts found in database.</p>
              <p className="text-xs text-muted-foreground mt-1">Click Add New Blog or use the AI Assistant to seed some.</p>
            </div>
          ) : (
            <div className="grid gap-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {blogs.map((blog) => (
                <div 
                  key={blog.id} 
                  className="rounded-2xl border border-border/80 bg-background/60 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-card/70"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-widest bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        {blog.category}
                      </span>
                      <span className="text-xs text-muted-foreground">• {blog.read_time || "5 min read"}</span>
                    </div>
                    <h3 className="text-base font-bold text-foreground line-clamp-1">{blog.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1">{blog.excerpt}</p>
                    <p className="text-[10px] text-muted-foreground">
                      By <span className="font-semibold text-foreground">{blog.author}</span>
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    <button 
                      onClick={() => handleEditClick(blog)}
                      className="p-2 rounded-lg border border-border bg-card/65 text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(blog.id, blog.title)}
                      disabled={isPending}
                      className="p-2 rounded-lg border border-border bg-card/65 text-muted-foreground hover:text-rose-500 hover:border-rose-500/40 transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "create" && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border/80 bg-card/85 p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-primary" />
              {editId ? "Update Blog Post" : "Compose New Blog Post"}
            </h3>
            {editId && (
              <button 
                type="button"
                onClick={handleCancelEdit}
                className="text-xs text-muted-foreground hover:text-rose-500 transition-colors"
              >
                Cancel Editing
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Title *</label>
              <input 
                type="text"
                required
                placeholder="How to build in public in 2026"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/45"
              />
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category *</label>
                <select 
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/45"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              
              <div className="col-span-1 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Author</label>
                <input 
                  type="text"
                  placeholder="Sarah Chen"
                  value={author}
                  onChange={e => setAuthor(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/45"
                />
              </div>

              <div className="col-span-1 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Read Time</label>
                <input 
                  type="text"
                  placeholder="6 min read"
                  value={readTime}
                  onChange={e => setReadTime(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/45"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Excerpt / Summary *</label>
            <input 
              type="text"
              required
              placeholder="A short summary shown in listing cards to attract readers."
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/45"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Content Paragraphs *</label>
              <span className="text-[10px] text-muted-foreground">Separate paragraphs with double newlines (Enter twice)</span>
            </div>
            <textarea 
              rows={8}
              required
              placeholder="First paragraph context...&#10;&#10;Second paragraph outcome..."
              value={paragraphs}
              onChange={e => setParagraphs(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary/45 custom-scrollbar"
            />
          </div>

          <button 
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary/95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-md shadow-primary/20"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Publishing changes...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                {editId ? "Update and Publish Post" : "Publish Blog Post"}
              </>
            )}
          </button>
        </form>
      )}

      {activeTab === "ai" && (
        <div className="space-y-6 rounded-2xl border border-border/80 bg-card/85 p-6 shadow-soft">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
              Gemini AI Blog Assistant
            </h3>
            <p className="text-xs text-muted-foreground">
              Provide a topic or select a prompt preset below. The AI will generate a structured, publication-ready article with excerpts and read-time estimates.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              "Why transparency in founder equity splits creates successful startups",
              "From 0 to 10k MRR: How early-stage builders find their first 50 customers",
              "How to structure an asynchronous remote engineering team in 2026",
              "Navigating seed stage term sheets and SAFEs without losing control"
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAiPrompt(preset)}
                className="text-[11px] font-medium px-3 py-1.5 rounded-full border border-border bg-background/50 hover:border-amber-500/50 hover:text-amber-500 transition-colors text-left"
              >
                💡 {preset}
              </button>
            ))}
          </div>

          <form onSubmit={handleAIGenerate} className="space-y-4">
            <textarea 
              rows={4}
              required
              disabled={aiGenerating}
              placeholder="e.g., Why transparency in founder equity splits creates successful startups, highlighting early trust and structured vesting options."
              value={aiPrompt}
              onChange={e => setAiPrompt(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary/45"
            />

            <button 
              type="submit"
              disabled={aiGenerating}
              className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 py-2.5 text-sm font-bold shadow-[0_0_18px_rgba(245,158,11,0.2)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {aiGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  AI drafting post and formatting JSON...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  Draft Complete Post with AI
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
