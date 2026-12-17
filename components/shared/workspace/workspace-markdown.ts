export interface CustomTool {
  name: string;
  prompt: string;
}

export const STATIC_TOOLS = [
  "startup page generator",
  "pitch deck outline",
  "job description",
  "cofounder matching brief",
  "idea validation checklist",
  "roadmap planner",
  "GTM strategy",
  "landing page audit",
];

// Custom simple Markdown Parser
export function parseMarkdown(md: string) {
  if (!md) return "";
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Headers
  html = html.replace(/^### (.*$)/gim, '<h4 class="text-base font-bold text-foreground mt-4 mb-2">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 class="text-lg font-black text-foreground mt-5 mb-2.5">$1</h3>');
  html = html.replace(/^# (.*$)/gim, '<h2 class="text-2xl font-black text-gradient mt-6 mb-3">$1</h2>');

  // Bold / Italic
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-foreground">$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em class="italic text-muted-foreground">$1</em>');

  // Code block
  html = html.replace(/```([\s\S]*?)```/gm, (_match, code) => {
    const cleanCode = code.trim();
    return `<div class="relative group/code my-4">
      <pre class="bg-card dark:bg-zinc-950 text-zinc-150 p-4 rounded-xl font-mono text-xs overflow-x-auto border border-white/5 pr-12">${cleanCode}</pre>
      <button 
        onclick="navigator.clipboard.writeText(\`${cleanCode.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$")}\`)"
        class="absolute top-2 right-2 p-1 rounded-lg bg-card/80 dark:bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-zinc-400 hover:text-foreground opacity-0 group-hover/code:opacity-100 transition-all text-[10px]"
        title="Copy code"
      >
        Copy
      </button>
    </div>`;
  });

  html = html.replace(/`([^`]+)`/g, '<code class="bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded font-mono text-xs text-blue-600 dark:text-blue-400 border border-black/5 dark:border-white/5">$1</code>');

  // Bullet points
  html = html.replace(/^\s*-\s+(.*$)/gim, '<li class="ml-4 list-disc text-sm text-zinc-650 dark:text-zinc-300 mb-1.5 pl-1">$1</li>');
  html = html.replace(/^\s*\*\s+(.*$)/gim, '<li class="ml-4 list-disc text-sm text-zinc-650 dark:text-zinc-300 mb-1.5 pl-1">$1</li>');

  // Blockquotes
  html = html.replace(/^>\s+(.*$)/gim, '<blockquote class="border-l-4 border-indigo-500/50 bg-indigo-500/[0.03] px-4 py-2.5 rounded-r-xl text-xs italic text-muted-foreground my-3 leading-relaxed">$1</blockquote>');

  // Line breaks
  html = html.replace(/\n$/gim, "<br />");

  return html;
}
