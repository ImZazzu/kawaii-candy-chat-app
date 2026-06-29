import { InferenceRequest } from "./types";
import { selectModel } from "./model-router";
import { streamCompletion } from "./openrouter-client";

export async function generateCharacterResponse(request: InferenceRequest) {
  const route = await selectModel(request);
  return streamCompletion(route.modelId, request);
}
