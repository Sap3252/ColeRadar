import type Anthropic from '@anthropic-ai/sdk';
import { BROWSER_TOOL_NAMES, BROWSER_TOOLS } from '@coleradar/shared';
import { z } from 'zod';
import type { AssistantTool } from '../../utils/assistantTool.js';
import { currentNoticesTool } from '../notices/currentNoticesTool.js';
import { searchPlaceTool } from '../places/searchPlaceTool.js';
import { nearbyStopsTool, searchLineTool } from '../transit/transitTools.js';

// Las 7 herramientas del asistente. Las del backend se ejecutan acá; las del navegador (BROWSER_TOOLS)
// consultan a la Municipalidad, que no les responde a los servidores en la nube, así que solo se describen.

const BACKEND_TOOLS: AssistantTool[] = [searchLineTool, nearbyStopsTool, currentNoticesTool, searchPlaceTool];

const backendToolsByName = new Map(BACKEND_TOOLS.map((tool) => [tool.name, tool]));

export const getBackendTool = (name: string): AssistantTool | undefined => backendToolsByName.get(name);

function toToolDefinition(name: string, description: string, inputSchema: z.ZodType): Anthropic.Beta.BetaTool {
  // io 'input': los campos con valor por defecto quedan opcionales para Claude.
  const { $schema: _draft, ...jsonSchema } = z.toJSONSchema(inputSchema, { io: 'input' });
  return { name, description, input_schema: jsonSchema as Anthropic.Beta.BetaTool.InputSchema };
}

/** Siempre en el mismo orden: si cambiara entre pedidos, la API no podría reutilizar su caché. */
export const TOOL_DEFINITIONS: Anthropic.Beta.BetaTool[] = [
  ...BACKEND_TOOLS.map(({ name, description, inputSchema }) => toToolDefinition(name, description, inputSchema)),
  ...BROWSER_TOOL_NAMES.map((name) => toToolDefinition(name, BROWSER_TOOLS[name].description, BROWSER_TOOLS[name].inputSchema)),
];
