import { GoogleGenAI } from '@google/genai';
import { allocateUnits } from '../shared/allocator';
import { DEMO_SCENARIOS } from '../shared/demoScenarios';
import { selectRoute } from '../shared/routing';
import type { DispatchRequest, DispatchResponse } from '../shared/types';
import { buildSystemPrompt } from './prompt';
import { getToolDefinitions } from './tools';

/**
 * Runs a baseline dispatch request using deterministic allocation and optional Gemini client.
 */
export function runDispatch(request: DispatchRequest): DispatchResponse {
  const scenario = DEMO_SCENARIOS.find((item) => item.id === request.scenarioId);
  const requested = scenario ? scenario.requestedUnits : 1;
  const available = scenario ? scenario.availableUnits : 1;
  const allocatedUnits = allocateUnits(requested, available);
  const route = selectRoute(request.prompt);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const primaryModel = process.env.GEMINI_PRIMARY_MODEL ?? 'gemini-2.5-flash-lite';
  const modelUsed = apiKey ? primaryModel : 'deterministic-baseline';

  // Ensure SDK and prompt/tool wiring remain valid without calling external APIs in baseline tests.
  if (apiKey) {
    const client = new GoogleGenAI({ apiKey });
    void client;
  }

  const systemPrompt = buildSystemPrompt();
  const tools = getToolDefinitions();

  return {
    status: 'ok',
    route,
    allocatedUnits,
    summary: `Baseline dispatch ready (${tools.length} tool, prompt ${systemPrompt.length} chars).`,
    modelUsed,
  };
}
