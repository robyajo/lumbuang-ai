export type CapabilityMap = Record<string, boolean>

export type ProviderCatalogItem = {
  slug: string
  name: string
  website: string
  docsUrl: string
  authStyle: "bearer" | "x-api-key" | "anthropic" | "google" | "custom"
  defaultBaseUrl: string
  modelsPath: string
  capabilities: CapabilityMap
}

export const CAPABILITY_KEYS = [
  "chat",
  "tools",
  "vision",
  "voice",
  "embeddings",
  "image",
  "reasoning",
  "json",
] as const

export const PROVIDER_CATALOG: ProviderCatalogItem[] = [
  {
    slug: "openai",
    name: "OpenAI",
    website: "https://platform.openai.com",
    docsUrl: "https://platform.openai.com/docs",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.openai.com/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: true, embeddings: true, image: true, reasoning: true, json: true },
  },
  {
    slug: "anthropic",
    name: "Anthropic",
    website: "https://console.anthropic.com",
    docsUrl: "https://docs.anthropic.com",
    authStyle: "anthropic",
    defaultBaseUrl: "https://api.anthropic.com/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: false, embeddings: false, image: false, reasoning: true, json: true },
  },
  {
    slug: "google",
    name: "Google Gemini",
    website: "https://aistudio.google.com",
    docsUrl: "https://ai.google.dev/gemini-api/docs",
    authStyle: "google",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: true, embeddings: true, image: true, reasoning: true, json: true },
  },
  {
    slug: "groq",
    name: "Groq",
    website: "https://console.groq.com",
    docsUrl: "https://console.groq.com/docs",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.groq.com/openai/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: true, embeddings: false, image: false, reasoning: true, json: true },
  },
  {
    slug: "openrouter",
    name: "OpenRouter",
    website: "https://openrouter.ai",
    docsUrl: "https://openrouter.ai/docs",
    authStyle: "bearer",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: false, embeddings: false, image: true, reasoning: true, json: true },
  },
  {
    slug: "together",
    name: "Together AI",
    website: "https://www.together.ai",
    docsUrl: "https://docs.together.ai",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.together.xyz/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: false, embeddings: true, image: true, reasoning: true, json: true },
  },
  {
    slug: "fireworks",
    name: "Fireworks",
    website: "https://fireworks.ai",
    docsUrl: "https://docs.fireworks.ai",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.fireworks.ai/inference/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: false, embeddings: true, image: true, reasoning: true, json: true },
  },
  {
    slug: "mistral",
    name: "Mistral",
    website: "https://console.mistral.ai",
    docsUrl: "https://docs.mistral.ai",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.mistral.ai/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: false, embeddings: true, image: false, reasoning: true, json: true },
  },
  {
    slug: "deepseek",
    name: "DeepSeek",
    website: "https://platform.deepseek.com",
    docsUrl: "https://api-docs.deepseek.com",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.deepseek.com",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: false, voice: false, embeddings: false, image: false, reasoning: true, json: true },
  },
  {
    slug: "xai",
    name: "xAI",
    website: "https://console.x.ai",
    docsUrl: "https://docs.x.ai",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.x.ai/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: false, embeddings: false, image: true, reasoning: true, json: true },
  },
  {
    slug: "cohere",
    name: "Cohere",
    website: "https://dashboard.cohere.com",
    docsUrl: "https://docs.cohere.com",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.cohere.com/v2",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: false, voice: false, embeddings: true, image: false, reasoning: true, json: true },
  },
  {
    slug: "perplexity",
    name: "Perplexity",
    website: "https://www.perplexity.ai",
    docsUrl: "https://docs.perplexity.ai",
    authStyle: "bearer",
    defaultBaseUrl: "https://api.perplexity.ai",
    modelsPath: "/models",
    capabilities: { chat: true, tools: false, vision: false, voice: false, embeddings: false, image: false, reasoning: true, json: true },
  },
  {
    slug: "huggingface",
    name: "Hugging Face",
    website: "https://huggingface.co",
    docsUrl: "https://huggingface.co/docs/api-inference",
    authStyle: "bearer",
    defaultBaseUrl: "https://router.huggingface.co/v1",
    modelsPath: "/models",
    capabilities: { chat: true, tools: true, vision: true, voice: true, embeddings: true, image: true, reasoning: true, json: true },
  },
]
