import { z } from 'zod';
import { HttpError } from './HttpError.js';

// Base de las herramientas del asistente que ejecuta el backend (buscar_lugar, buscar_linea,
// paradas_cercanas, avisos_vigentes). Todas validan lo que arma Claude, consultan un servicio y le
// devuelven el resultado como JSON. Para ofrecérsela a Claude: z.toJSONSchema(tool.inputSchema, { io: 'input' }).

/** Lo que se le devuelve a Claude. Si isError es true, content explica qué falló para que corrija el pedido. */
export interface ToolResult {
  content: string;
  isError: boolean;
}

export interface AssistantTool {
  name: string;
  /** Lo que lee Claude para decidir cuándo usarla. */
  description: string;
  inputSchema: z.ZodType;
  run: (rawInput: unknown) => Promise<ToolResult>;
}

interface AssistantToolDefinition<Input> {
  name: string;
  description: string;
  inputSchema: z.ZodType<Input>;
  /** Devuelve lo que Claude necesita para responder; se le manda como JSON. */
  execute: (input: Input) => Promise<unknown>;
}

/**
 * Arma una herramienta que valida los datos antes de ejecutarla. Los datos inválidos y los errores
 * esperables de los servicios (una línea que no existe, paradas sin cargar) vuelven como resultado,
 * para que Claude los corrija o se los cuente al usuario; solo tira error si falla algo inesperado, como la base.
 */
export function createAssistantTool<Input>({
  name,
  description,
  inputSchema,
  execute,
}: AssistantToolDefinition<Input>): AssistantTool {
  const run = async (rawInput: unknown): Promise<ToolResult> => {
    const input = inputSchema.safeParse(rawInput);
    if (!input.success) return { content: `Datos inválidos: ${z.prettifyError(input.error)}`, isError: true };

    try {
      return { content: JSON.stringify(await execute(input.data)), isError: false };
    } catch (error) {
      if (error instanceof HttpError) return { content: error.message, isError: true };
      throw error;
    }
  };
  return { name, description, inputSchema, run };
}
