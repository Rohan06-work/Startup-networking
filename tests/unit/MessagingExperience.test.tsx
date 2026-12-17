import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MessageBubble } from "@/components/messaging/MessageBubble";
import { MessageComposer } from "@/components/messaging/MessageComposer";
import { EmojiPicker } from "@/components/messaging/EmojiPicker";

vi.mock("@/lib/actions/message-premium.actions", () => ({
  getDraft: vi.fn().mockResolvedValue({ data: null, error: null }),
  saveDraft: vi.fn().mockResolvedValue({ data: null, error: null }),
  clearDraft: vi.fn().mockResolvedValue({ data: null, error: null }),
  searchMentionProfiles: vi.fn().mockResolvedValue({ data: [], error: null }),
}));

describe("Messaging UI & UX improvements", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it("renders markdown links and bold safely and triggers retry on failed optimistic message", () => {
    const onRetry = vi.fn();
    const failedMessage = {
      id: "optimistic-1",
      body: "Check **our deck** at [StartupSync](https://startupsync.io)",
      sender_id: "user-1",
      read_at: null,
      created_at: new Date().toISOString(),
      status: "failed",
      sender: { id: "user-1", username: "founder", full_name: "Founder One", avatar_url: null },
    };

    render(
      <MessageBubble
        message={failedMessage}
        currentUserId="user-1"
        onReact={vi.fn()}
        onPin={vi.fn()}
        onUnpin={vi.fn()}
        onBookmark={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onReply={vi.fn()}
        onRetry={onRetry}
        isBookmarked={false}
      />
    );

    expect(screen.getByText("our deck").tagName).toBe("STRONG");
    const link = screen.getByRole("link", { name: "StartupSync" });
    expect(link).toHaveAttribute("href", "https://startupsync.io");

    const retryBtn = screen.getByRole("button", { name: /retry/i });
    fireEvent.click(retryBtn);
    expect(onRetry).toHaveBeenCalledWith(failedMessage);
  });

  it("clears composer immediately on send and notifies typing state via callback", async () => {
    const onSend = vi.fn().mockResolvedValue(true);
    const onTypingChange = vi.fn();

    render(
      <MessageComposer
        threadId="thread-abc"
        onSend={onSend}
        replyingToMessage={null}
        onCancelReply={vi.fn()}
        onTypingChange={onTypingChange}
      />
    );

    const textarea = screen.getByPlaceholderText("Type a message...");
    fireEvent.change(textarea, { target: { value: "Hello founder!" } });

    expect(onTypingChange).toHaveBeenCalledWith(true);

    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: false });

    await waitFor(() => {
      expect(onSend).toHaveBeenCalledWith("Hello founder!", []);
    });
    expect((textarea as HTMLTextAreaElement).value).toBe("");
    expect(onTypingChange).toHaveBeenLastCalledWith(false);
  });

  it("filters emojis by keyword in EmojiPicker", () => {
    const onSelectEmoji = vi.fn();
    render(<EmojiPicker onSelectEmoji={onSelectEmoji} onClose={vi.fn()} />);

    const searchInput = screen.getByPlaceholderText("Search emoji...");
    fireEvent.change(searchInput, { target: { value: "rocket" } });

    const rocketBtn = screen.getByText("🚀");
    expect(rocketBtn).toBeInTheDocument();
    expect(screen.queryByText("😀")).not.toBeInTheDocument();

    fireEvent.click(rocketBtn);
    expect(onSelectEmoji).toHaveBeenCalledWith("🚀");
  });
});
