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
        json: async () => ({ output_text: "{\"ok\":true}" }),
      })
    );
  });

  it("sends low-tier nano options with output and verbosity caps", async () => {
    const { generateOpenAIJson } = await import("@/lib/ai/openai");

    await generateOpenAIJson("Return JSON", "System", {
      tier: "low",
      maxOutputTokens: 500,
    });

    const body = JSON.parse((fetch as any).mock.calls[0][1].body);
    expect(body.model).toBe("gpt-5.4-nano");
    expect(body.max_output_tokens).toBe(500);
    expect(body.text).toEqual({ verbosity: "low" });
    expect(body.reasoning).toEqual({ effort: "none" });
  });

  it("sends balanced mini options with low reasoning effort", async () => {
    const { generateOpenAIJson } = await import("@/lib/ai/openai");

    await generateOpenAIJson("Return JSON", "System", {
      tier: "balanced",
      maxOutputTokens: 900,
    });

    const body = JSON.parse((fetch as any).mock.calls[0][1].body);
    expect(body.model).toBe("gpt-5.4-mini");
    expect(body.max_output_tokens).toBe(900);
    expect(body.text).toEqual({ verbosity: "low" });
    expect(body.reasoning).toEqual({ effort: "low" });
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
