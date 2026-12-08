export interface DispatchRequest {
  scenarioId: string;
  prompt: string;
}

export interface DispatchResponse {
  status: 'ok';
  route: string;
  allocatedUnits: number;
  summary: string;
  modelUsed: string;
}

export interface ScenarioSummary {
  id: string;
  title: string;
  requestedUnits: number;
  availableUnits: number;
}
