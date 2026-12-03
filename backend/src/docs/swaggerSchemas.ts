import type { OpenAPIV2 } from 'openapi-types';
import { z } from 'zod';

// Piezas para documentar la API en Swagger 2.0. Lo que entra (cuerpos y consultas) se toma de los
// mismos esquemas Zod que validan los pedidos, así la documentación no se desactualiza; lo que sale se
// describe a mano en cada módulo (*.docs.ts), porque son interfaces de TypeScript.

/** Lo que documenta cada módulo: su grupo en /api/docs, sus rutas y los modelos que usan. */
export interface DocsSection {
  tag: OpenAPIV2.TagObject;
  paths: OpenAPIV2.PathsObject;
  definitions?: OpenAPIV2.DefinitionsObject;
}

const DATE_TIME_SCHEMA = { type: 'string', format: 'date-time' } as const;

/** Nombre del esquema de seguridad: la cookie de sesión de Better Auth. */
export const SESSION_SECURITY_NAME = 'sessionCookie';
/** Para las rutas que piden sesión (requireAuth). */
export const SESSION_REQUIRED: OpenAPIV2.SecurityRequirementObject[] = [{ [SESSION_SECURITY_NAME]: [] }];

/** Las fechas llegan como texto ISO y Zod las convierte en Date, que JSON Schema no sabe describir. */
function isDateSchema(schema: z.core.$ZodType): boolean {
  if (schema instanceof z.core.$ZodDate) return true;
  if (schema instanceof z.core.$ZodPipe) return isDateSchema(schema._zod.def.out);
  if (schema instanceof z.core.$ZodOptional || schema instanceof z.core.$ZodDefault) {
    return isDateSchema(schema._zod.def.innerType);
  }
  return false;
}

type JsonSchema = Record<string, unknown>;

/**
 * Zod describe un campo que acepta null como anyOf [el tipo, { type: 'null' }], pero Swagger 2.0 no tiene
 * el tipo null: se deja solo el tipo y se marca con x-nullable, la extensión que entiende Swagger UI.
 */
function toXNullable(converted: JsonSchema) {
  const options = converted.anyOf;
  if (!Array.isArray(options)) return;
  const nonNullOptions = (options as JsonSchema[]).filter(({ type }) => type !== 'null');
  if (nonNullOptions.length !== 1 || nonNullOptions.length === options.length) return;

  delete converted.anyOf;
  Object.assign(converted, nonNullOptions[0], { 'x-nullable': true });
}

/** Esquema Zod de lo que se recibe → modelo de Swagger 2.0 (JSON Schema draft 4). */
export function toSwaggerSchema(schema: z.ZodType): OpenAPIV2.SchemaObject {
  const { $schema: _draft, ...jsonSchema } = z.toJSONSchema(schema, {
    target: 'draft-4',
    // Lo que manda el cliente, antes de las conversiones de Zod (por ejemplo, "true" en la consulta).
    io: 'input',
    unrepresentable: 'any',
    override: ({ zodSchema, jsonSchema: converted }) => {
      if (isDateSchema(zodSchema)) Object.assign(converted, DATE_TIME_SCHEMA);
      if (zodSchema instanceof z.core.$ZodNullable) toXNullable(converted);
      // .int() de Zod agrega como tope el mayor entero seguro (9007199254740991): no es un límite nuestro.
      if (converted.maximum === Number.MAX_SAFE_INTEGER) delete converted.maximum;
      if (converted.minimum === Number.MIN_SAFE_INTEGER) delete converted.minimum;
    },
  });
  // Con target draft-4 el resultado ya tiene la forma de Swagger 2.0; solo cambia el tipo de TypeScript.
  return jsonSchema as OpenAPIV2.SchemaObject;
}

function toQueryParameter(
  name: string,
  { type, ...constraints }: OpenAPIV2.SchemaObject,
  isRequired: boolean,
): OpenAPIV2.GeneralParameterObject {
  // Swagger 2.0 pide un tipo simple (string, integer, number) para cada parámetro de la consulta.
  if (typeof type !== 'string') throw new Error(`El parámetro ${name} de la consulta no tiene un tipo simple`);
  return { ...constraints, name, in: 'query', type, required: isRequired };
}

/** En Swagger 2.0 cada parámetro de la consulta se declara aparte, no como un objeto. */
export function toQueryParameters(schema: z.ZodObject): OpenAPIV2.GeneralParameterObject[] {
  const { properties = {}, required = [] } = toSwaggerSchema(schema);
  return Object.entries(properties).map(([name, property]) => toQueryParameter(name, property, required.includes(name)));
}

export const definitionRef = (name: string): OpenAPIV2.ReferenceObject => ({ $ref: `#/definitions/${name}` });

export const arrayOf = (name: string): OpenAPIV2.SchemaObject => ({ type: 'array', items: definitionRef(name) });

export const idPathParameter = (description: string): OpenAPIV2.GeneralParameterObject => ({
  name: 'id',
  in: 'path',
  required: true,
  type: 'string',
  description,
});

export const jsonBodyParameter = (definitionName: string): OpenAPIV2.InBodyParameterObject => ({
  name: 'body',
  in: 'body',
  required: true,
  schema: definitionRef(definitionName),
});

export const jsonResponse = (description: string, schema: OpenAPIV2.SchemaObject): OpenAPIV2.ResponseObject => ({
  description,
  schema,
});

/** Respuesta de error con el cuerpo { error, details? }, para los casos que no cubre ERROR_RESPONSES. */
export const errorResponse = (description: string): OpenAPIV2.ResponseObject => ({
  description,
  schema: definitionRef('ErrorResponse'),
});

/** Las respuestas de error de la API, con el cuerpo { error, details? } que arma errorHandler. */
export const ERROR_RESPONSES = {
  badRequest: errorResponse('Datos inválidos: details dice qué campo falló y por qué'),
  unauthorized: errorResponse('Falta iniciar sesión'),
  forbidden: errorResponse('La cuenta no tiene rol admin'),
  notFound: (what: string) => errorResponse(`${what} no existe o está dado de baja`),
  unavailable: (reason: string) => errorResponse(reason),
} as const;

/** Lo que agregan las rutas que solo puede usar un admin (requireAuth + requireAdmin). */
export const ADMIN_ONLY = {
  security: SESSION_REQUIRED,
  responses: { 401: ERROR_RESPONSES.unauthorized, 403: ERROR_RESPONSES.forbidden },
} as const;

/** Respuesta paginada (?page=&limit=) con los elementos en data. */
export const paginatedOf = (definitionName: string): OpenAPIV2.SchemaObject => ({
  type: 'object',
  required: ['data', 'page', 'limit', 'total', 'totalPages'],
  properties: {
    data: arrayOf(definitionName),
    page: { type: 'integer', description: 'Página actual, desde 1' },
    limit: { type: 'integer', description: 'Elementos por página' },
    total: { type: 'integer', description: 'Cantidad total de elementos' },
    totalPages: { type: 'integer' },
  },
});

/** Modelos que usan todos los módulos. */
export const COMMON_DEFINITIONS: OpenAPIV2.DefinitionsObject = {
  ErrorResponse: {
    type: 'object',
    required: ['error'],
    properties: {
      error: { type: 'string', description: 'Mensaje para mostrar, en español' },
      details: {
        ...arrayOf('ValidationErrorDetail'),
        description: 'Solo en errores 400: un detalle por cada campo que no pasó la validación',
      },
    },
  },
  ValidationErrorDetail: {
    type: 'object',
    required: ['field', 'message'],
    properties: { field: { type: 'string', example: 'title' }, message: { type: 'string' } },
  },
};
