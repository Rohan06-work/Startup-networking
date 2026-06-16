const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";
export const DEFAULT_OPENAI_MODEL_LOW = "gpt-5.4-nano";
export const DEFAULT_OPENAI_MODEL_BALANCED = "gpt-5.4-mini";

export type OpenAIModelTier = "low" | "balanced";
export type OpenAIReasoningEffort = "none" | "low" | "medium";
export type OpenAIVerbosity = "low" | "medium";

export type OpenAIGenerationOptions = {
  apiKey?: string | null;
  model?: string;
  tier?: OpenAIModelTier;
  maxOutputTokens?: number;
  verbosity?: OpenAIVerbosity;
  reasoningEffort?: OpenAIReasoningEffort;
};

type OpenAIResponseContent = {
  type?: string;
  text?: string;
};

type OpenAIResponseOutput = {
  type?: string;
  content?: OpenAIResponseContent[];
};

type OpenAIResponse = {
  output_text?: string;
  output?: OpenAIResponseOutput[];
  error?: { message?: string };
};

export function hasOpenAIKey(apiKey?: string | null) {
  return Boolean(apiKey || process.env.OPENAI_API_KEY);
}

export function getOpenAIModel(options: OpenAIGenerationOptions = {}) {
  if (options.model) return options.model;
  if (process.env.OPENAI_MODEL) return process.env.OPENAI_MODEL;
  if (options.tier === "balanced") {
    return process.env.OPENAI_MODEL_BALANCED || DEFAULT_OPENAI_MODEL_BALANCED;
  }
  return process.env.OPENAI_MODEL_LOW || DEFAULT_OPENAI_MODEL_LOW;
}

export async function generateOpenAIText(
  prompt: string,
  system?: string,
  options: OpenAIGenerationOptions = {}
) {
  const response = await createOpenAIResponse(prompt, system, options);
  return extractOpenAIText(response);
}

export async function generateOpenAIJson<T>(
  prompt: string,
  system?: string,
  options: OpenAIGenerationOptions = {}
): Promise<T> {
  const text = await generateOpenAIText(
    `${prompt}\n\nReturn only valid JSON. Do not wrap the JSON in markdown fences.`,
    system,
    options
  );
  return JSON.parse(stripJsonFence(text));
}

async function createOpenAIResponse(
  prompt: string,
  system?: string,
  options: OpenAIGenerationOptions = {}
): Promise<OpenAIResponse> {
  const apiKey = options.apiKey || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  const tier = options.tier || "low";
  const verbosity = options.verbosity || "low";
  const reasoningEffort = options.reasoningEffort || (tier === "balanced" ? "low" : "none");

  const res = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: getOpenAIModel({ ...options, tier }),
      input: [
        ...(system ? [{ role: "system", content: system }] : []),
        { role: "user", content: prompt },
      ],
      ...(options.maxOutputTokens ? { max_output_tokens: options.maxOutputTokens } : {}),
      text: { verbosity },
      reasoning: { effort: reasoningEffort },
    }),
  });

  const data = (await res.json()) as OpenAIResponse;
  if (!res.ok) {
    throw new Error(data.error?.message || `OpenAI request failed with status ${res.status}`);
  }
  return data;
}

function extractOpenAIText(response: OpenAIResponse) {
  if (response.output_text) return response.output_text.trim();

  const text = response.output
    ?.flatMap((item) => item.content || [])
    .map((content) => content.text)
    .filter(Boolean)
    .join("\n")
    .trim();

  if (!text) {
    throw new Error("OpenAI response did not include text output");
  }

  return text;
}

export function stripJsonFence(text: string) {
  return text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
}
