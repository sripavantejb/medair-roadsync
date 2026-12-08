export interface ToolDefinition {
  name: string;
  description: string;
}

/**
 * Returns the server-side tool definitions available to the coordinator.
 */
export function getToolDefinitions(): readonly ToolDefinition[] {
  return [
    {
      name: 'allocate_units',
      description: 'Computes bounded unit allocation from scenario capacity.',
    },
  ];
}
