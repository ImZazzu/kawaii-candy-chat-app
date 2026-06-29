export type SubscriptionTier = string;

export interface ModelRoute {
  provider: "openrouter";
  modelId: string;
  tier: SubscriptionTier;
}

export interface InferenceMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface InferenceRequest {
  messages: InferenceMessage[];
  tier: SubscriptionTier;
  modelId?: string;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
}

export interface InferenceResult {
  content: string;
  modelUsed: string;
  tokensUsed: number;
  costCents: number;
}

export interface StreamDelta {
  type: "delta";
  content: string;
}

export interface StreamDone {
  type: "done";
  metadata: {
    modelUsed: string;
    tokensUsed: number;
    costCents: number;
    messageId: string;
  };
}

export interface StreamError {
  type: "error";
  message: string;
  code?: string;
}

export interface StreamNsfwDetected {
  type: "nsfw_detected";
  source: "user" | "assistant";
}

export type StreamEvent = StreamDelta | StreamDone | StreamError | StreamNsfwDetected;
