import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PostCard } from "@/components/social/PostCard";

vi.mock("@/lib/actions/social.actions", () => ({
  likePost: vi.fn().mockResolvedValue({ data: null, error: null }),
  unlikePost: vi.fn().mockResolvedValue({ data: null, error: null }),
  toggleRepost: vi.fn().mockResolvedValue({ data: null, error: null, reposted: true }),
}));

vi.mock("@/components/social/PostEngagementModal", () => ({
  PostEngagementModal: () => null,
}));

vi.mock("@/components/social/PostImpressionTracker", () => ({
  PostImpressionTracker: () => null,
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const samplePost: any = {
  id: "11111111-1111-4111-8111-111111111111",
  author_id: "22222222-2222-4222-8222-222222222222",
  content: "Shipped our v2 onboarding and cut time-to-match by 40%.",
  type: "update",
  likes_count: 12,
  comments_count: 4,
  reposts_count: 2,
  has_liked: false,
  has_reposted: false,
  created_at: new Date().toISOString(),
  media_urls: [],
  author: {
    id: "22222222-2222-4222-8222-222222222222",
    username: "alexfounder",
    full_name: "Alex Founder",
    avatar_url: null,
    verification_status: "trusted",
  },
};

describe("PostCard & PostActionBar interactions", () => {
  it("links comments directly to the post detail discussion and supports saving & menu actions", () => {
    const onToggleSave = vi.fn();
    const onHidePost = vi.fn();

    render(
      <PostCard
        post={samplePost}
        isSaved={false}
        onToggleSave={onToggleSave}
        onHidePost={onHidePost}
      />,
    );

    const commentLink = screen.getByRole("link", { name: /open 4 comments/i });
    expect(commentLink).toHaveAttribute(
      "href",
      "/dashboard/feed/11111111-1111-4111-8111-111111111111",
    );

    fireEvent.click(screen.getByRole("button", { name: /save post for later/i }));
    expect(onToggleSave).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /open post menu/i }));
    expect(screen.getByRole("menu")).toBeVisible();

    fireEvent.click(screen.getByRole("menuitem", { name: /hide from feed/i }));
    expect(onHidePost).toHaveBeenCalledTimes(1);
  });

  it("expands post media in lightbox and allows author to delete own post", () => {
    const onDeletePost = vi.fn();
    const postWithMedia = {
      ...samplePost,
      media_urls: ["https://example.com/demo.png"],
    };

    render(
      <PostCard
        post={postWithMedia}
        currentUserId={samplePost.author_id}
        onDeletePost={onDeletePost}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /inspect post image/i }));
    expect(screen.getByRole("dialog", { name: /image preview/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /close image preview/i }));
    expect(screen.queryByRole("dialog", { name: /image preview/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /open post menu/i }));
    fireEvent.click(screen.getByRole("menuitem", { name: /delete post/i }));
    expect(onDeletePost).toHaveBeenCalledWith(samplePost.id);
  });
});
