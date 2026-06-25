import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { UserBlogManager } from "@/components/dashboard/UserBlogManager";

interface PageProps {
  searchParams: Promise<{ create?: string }>;
}

export default async function UserBlogsPage(props: PageProps) {
  const searchParams = await props.searchParams;
  const autoCreate = searchParams.create === "true";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent("/dashboard/blogs?create=true")}`);
  }

  // Fetch blogs authored by the current user
  let userBlogs: any[] = [];
  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("*")
      .eq("author_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      userBlogs = data;
    } else if (error) {
      console.error("Blogs query returned error:", error.message);
    }
  } catch (err) {
    console.error("Failed to load user blogs:", err);
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <UserBlogManager initialBlogs={userBlogs} userId={user.id} autoCreate={autoCreate} />
    </div>
  );
}
