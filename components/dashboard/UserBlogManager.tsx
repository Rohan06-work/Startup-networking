"use client";

import React, { useState, useEffect, useTransition } from "react";
import { 
  BookOpen, 
  Trash2, 
  Edit3, 
  PlusCircle, 
  Check, 
  Loader2, 
  AlertCircle,
  Eye,
  Calendar,
  Clock
} from "lucide-react";
import { createBlogPost, updateBlogPost, deleteBlogPost } from "@/lib/actions/blog.actions";
import { ImageUploader } from "@/components/shared/ImageUploader";

interface UserBlogManagerProps {
  initialBlogs: any[];
  userId: string;
  autoCreate?: boolean;
}

export function UserBlogManager({ initialBlogs, userId, autoCreate = false }: UserBlogManagerProps) {
  const [blogs, setBlogs] = useState<any[]>(initialBlogs);
  const [activeTab, setActiveTab] = useState<"list" | "create">("list");
  const [isPending, startTransition] = useTransition();

  // Form State
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Startup Growth");
  const [excerpt, setExcerpt] = useState("");
  const [paragraphs, setParagraphs] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // Status message state
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const categories = [
    "Startup Growth", "Fundraising", "AI Tools", "Hiring", "Remote Work", "Founder Stories"
  ];

  // Auto-switch to create tab if query parameter is set
  useEffect(() => {
    if (autoCreate) {
      setActiveTab("create");
    }
  }, [autoCreate]);

  const triggerStatus = (type: "success" | "error", text: string) => {
    setStatus({ type, text });
    setTimeout(() => setStatus(null), 5000);
  };

  const handleEditClick = (blog: any) => {
    setEditId(blog.id);
    setTitle(blog.title);
    setCategory(blog.category || "Startup Growth");
    setExcerpt(blog.excerpt || "");
    setImageUrl(blog.image_url || "");
    
    // Check if content is array or string
    const contentText = Array.isArray(blog.content) 
      ? blog.content.join("\n\n") 
      : (blog.content || "");
    setParagraphs(contentText);
    
    setActiveTab("create");
    triggerStatus("success", `Editing post: "${blog.title.slice(0, 25)}..."`);
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setTitle("");
    setCategory("Startup Growth");
    setExcerpt("");
    setParagraphs("");
    setImageUrl("");
    setActiveTab("list");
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

  // Helper to calculate reading time
  const getReadTime = () => {
    const text = paragraphs.trim();
    if (!text) return "1 min read";
    const words = text.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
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

    const calculatedReadTime = getReadTime();

    const payload = {
      title: title.trim(),
      excerpt: excerpt.trim(),
      category: category.trim(),
      readTime: calculatedReadTime,
      content: contentArray,
      imageUrl: imageUrl || null,
      author: "", // Will be replaced server-side by User Profile Name
    };

    startTransition(async () => {
      if (editId) {
        // Update Action
        const res = await updateBlogPost(editId, payload);
        if (res.error) {
          triggerStatus("error", res.error);
        } else if (res.data) {
          const updatedPost = {
            id: res.data.id,
            title: res.data.title,
            excerpt: res.data.excerpt,
            category: res.data.category,
            author: res.data.author,
            read_time: res.data.readTime,
            content: res.data.content,
            image_url: res.data.imageUrl,
            view_count: res.data.viewCount || 0,
            created_at: new Date().toISOString(),
          };
          setBlogs(prev => prev.map(b => b.id === editId ? updatedPost : b));
          triggerStatus("success", "Blog post updated successfully.");
          handleCancelEdit();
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
            image_url: res.data.imageUrl,
            view_count: res.data.viewCount || 0,
            created_at: new Date().toISOString(),
          };
          setBlogs(prev => [newPost, ...prev]);
          triggerStatus("success", "Blog post published successfully.");
          handleCancelEdit();
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="mb-4">
        <p className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
          <BookOpen className="h-3.5 w-3.5" /> Blog Dashboard
        </p>
        <h1 className="mt-3 text-4xl font-bold text-foreground">Manage Your Articles</h1>
        <p className="text-muted-foreground mt-2">
          Compose, edit, and track real-time view counts of your startup posts.
        </p>
      </header>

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
          My Published Articles ({blogs.length})
        </button>
        <button 
          onClick={() => {
            if (!editId) {
              // reset fields if adding new
              setTitle("");
              setCategory("Startup Growth");
              setExcerpt("");
              setParagraphs("");
              setImageUrl("");
            }
            setActiveTab("create");
          }}
          className={`pb-3 font-semibold text-sm transition-all relative ${
            activeTab === "create" 
              ? "text-primary border-b-2 border-primary" 
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {editId ? "Edit Article" : "Write New Article"}
        </button>
      </div>

      {/* Active Tab Contents */}
      {activeTab === "list" && (
        <div className="space-y-4">
          {blogs.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-border/60 bg-card/20 backdrop-blur-md">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-bold text-foreground">You haven't written any articles yet</p>
              <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
                Share your insights, strategies, or founder stories with the StartupSync community.
              </p>
              <button
                onClick={() => setActiveTab("create")}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-foreground hover:bg-primary/95 transition-all"
              >
                <PlusCircle className="h-4.5 w-4.5" /> Write Your First Post
              </button>
            </div>
          ) : (
            <div className="grid gap-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
              {blogs.map((blog) => (
                <div 
                  key={blog.id} 
                  className="rounded-2xl border border-border/80 bg-background/60 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:bg-card/75 backdrop-blur-md"
                >
                  <div className="flex items-start gap-4">
                    {blog.image_url && (
                      <div className="h-16 w-24 shrink-0 rounded-xl bg-muted overflow-hidden border border-border/30 hidden md:block">
                        <img src={blog.image_url} alt={blog.title} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] uppercase font-bold tracking-widest bg-primary/10 text-primary px-2.5 py-0.5 rounded-full">
                          {blog.category}
                        </span>
                        <span className="text-xs text-muted-foreground">• {blog.read_time || "5 min read"}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          • <Calendar className="h-3 w-3" /> {new Date(blog.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-foreground line-clamp-1">{blog.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">{blog.excerpt}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                        <span className="flex items-center gap-1 bg-muted/40 px-2 py-0.5 rounded-md font-medium text-foreground/80">
                          <Eye className="h-3.5 w-3.5 text-indigo-400" /> {blog.view_count || 0} views
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button 
                      onClick={() => handleEditClick(blog)}
                      className="p-2.5 rounded-xl border border-border bg-card/65 text-muted-foreground hover:text-primary hover:border-primary/45 transition-colors shadow-sm"
                      title="Edit"
                    >
                      <Edit3 className="h-4.5 w-4.5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(blog.id, blog.title)}
                      disabled={isPending}
                      className="p-2.5 rounded-xl border border-border bg-card/65 text-muted-foreground hover:text-rose-500 hover:border-rose-500/45 transition-colors disabled:opacity-50 shadow-sm"
                      title="Delete"
                    >
                      {isPending ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Trash2 className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "create" && (
        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-border/80 bg-card/85 p-6 shadow-soft text-left">
          <div className="flex items-center justify-between border-b border-border/20 pb-4">
            <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
              <PlusCircle className="h-5.5 w-5.5 text-primary" />
              {editId ? "Edit Article Details" : "Compose New Article"}
            </h3>
            {editId && (
              <button 
                type="button"
                onClick={handleCancelEdit}
                className="text-xs font-bold text-muted-foreground hover:text-rose-500 transition-colors"
              >
                Cancel Editing
              </button>
            )}
          </div>

          {/* Banner Upload */}
          <div className="space-y-2">
            <ImageUploader 
              value={imageUrl} 
              onChange={setImageUrl} 
              aspectRatio="banner" 
              label="Article Banner Image" 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Title *</label>
              <input 
                type="text"
                required
                placeholder="How to build in public in 2026"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/45 focus:ring-1 focus:ring-primary/20"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category *</label>
              <select 
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/45"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Excerpt / Short Summary *</label>
            <input 
              type="text"
              required
              placeholder="A short summary shown in feed cards to attract readers."
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              className="w-full rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/45 focus:ring-1 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Body Content *</label>
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> Read Time: {getReadTime()}
              </span>
            </div>
            <textarea 
              rows={12}
              required
              placeholder="First paragraph context...&#10;&#10;Second paragraph outcome...&#10;&#10;Separate paragraphs with double newlines (Press Enter twice)."
              value={paragraphs}
              onChange={e => setParagraphs(e.target.value)}
              className="w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary/45 focus:ring-1 focus:ring-primary/20 custom-scrollbar leading-relaxed"
            />
            <p className="text-[10px] text-muted-foreground mt-1">
              * Tips: Use standard paragraphs. Press Enter twice to insert a clean visual separation between paragraphs.
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            {editId && (
              <button 
                type="button"
                onClick={handleCancelEdit}
                className="flex-1 rounded-xl border border-border py-3 text-sm font-semibold text-muted-foreground hover:bg-card/40 transition-all"
              >
                Cancel
              </button>
            )}
            <button 
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-primary/95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-500/10 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  {editId ? "Updating..." : "Publishing..."}
                </>
              ) : (
                <>
                  <Check className="h-4.5 w-4.5" />
                  {editId ? "Save Changes" : "Publish Article"}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
