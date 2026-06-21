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
  };
}

export interface StreamError {
  type: "error";
  message: string;
}

export type StreamEvent = StreamDelta | StreamDone | StreamError;
