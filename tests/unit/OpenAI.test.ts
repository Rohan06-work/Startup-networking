import { beforeEach, describe, expect, it, vi } from "vitest";

describe("OpenAI helper", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
    process.env.OPENAI_API_KEY = "test-key";
    delete process.env.OPENAI_MODEL;
    delete process.env.OPENAI_MODEL_LOW;
    delete process.env.OPENAI_MODEL_BALANCED;

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                role: "assistant",
                content: '{"ok":true}',
              },
            },
          ],
        }),
      })
    );
  });

  it("sends low-tier options with output caps", async () => {
    const { generateOpenAIJson } = await import("@/lib/ai/openai");

    await generateOpenAIJson("Return JSON", "System", {
      tier: "low",
      maxOutputTokens: 500,
    });

    const body = JSON.parse((fetch as any).mock.calls[0][1].body);
    expect(body.model).toBe("gpt-4o-mini");
    expect(body.max_tokens).toBe(500);
    expect(body.messages).toEqual([
      { role: "system", content: "System" },
      { role: "user", content: "Return JSON\n\nReturn only valid JSON. Do not wrap the JSON in markdown fences." },
    ]);
  });

  it("sends balanced options with max tokens", async () => {
    const { generateOpenAIJson } = await import("@/lib/ai/openai");

    await generateOpenAIJson("Return JSON", "System", {
      tier: "balanced",
      maxOutputTokens: 900,
    });

    const body = JSON.parse((fetch as any).mock.calls[0][1].body);
    expect(body.model).toBe("gpt-4o-mini");
    expect(body.max_tokens).toBe(900);
    expect(body.messages).toEqual([
      { role: "system", content: "System" },
      { role: "user", content: "Return JSON\n\nReturn only valid JSON. Do not wrap the JSON in markdown fences." },
    ]);
  });

  it("allows OPENAI_MODEL to override tier defaults", async () => {
    process.env.OPENAI_MODEL = "custom-test-model";
    const { generateOpenAIText } = await import("@/lib/ai/openai");

    await generateOpenAIText("Hello", "System", { tier: "low" });

    const body = JSON.parse((fetch as any).mock.calls[0][1].body);
    expect(body.model).toBe("custom-test-model");
  });

  it("uses an explicit per-user API key when provided", async () => {
    delete process.env.OPENAI_API_KEY;
    const { generateOpenAIText, hasOpenAIKey } = await import("@/lib/ai/openai");

    expect(hasOpenAIKey("user-key")).toBe(true);
    await generateOpenAIText("Hello", "System", { apiKey: "user-key", tier: "low" });

    expect((fetch as any).mock.calls[0][1].headers.Authorization).toBe("Bearer user-key");
  });
});
