// A veces Claude escribe un pedido de herramienta como texto ('<invoke name="..."><parameter ...>')
// en lugar de pedirla de verdad: la vuelta termina bien, pero ese marcado le llegaría tal cual al
// usuario. Acá se detecta y se limpia antes de responder.

const LEAKED_MARKUP = /<\/?(?:invoke|parameter|function_calls)\b|antml:/;
const INVOKED_NAMES = /<invoke\s+name="([^"]+)"/g;
const PARAMETER_VALUES = /<parameter\b[^>]*>([\s\S]*?)<\/parameter>/g;
const MARKUP_LINES = /^\s*antml:\S*\s*$/gm;
const ANY_TAG = /<\/?[A-Za-z_][\w:-]*(?:\s[^>]*)?>/g;

export const hasLeakedToolMarkup = (text: string) => LEAKED_MARKUP.test(text);

/**
 * El texto para el usuario sin el marcado. Si imitaba una respuesta final (por ejemplo un
 * "mensaje_final" que no existe), se rescata el texto que iba adentro. Si pedía una herramienta
 * real, esa consulta nunca se hizo y sus parámetros no sirven como respuesta: devuelve null.
 */
export function stripLeakedToolMarkup(text: string, toolNames: ReadonlySet<string>): string | null {
  const invokedNames = [...text.matchAll(INVOKED_NAMES)].map(([, name]) => name);
  if (invokedNames.some((name) => toolNames.has(name))) return null;

  const parameterValues = [...text.matchAll(PARAMETER_VALUES)].map(([, value]) => value.trim());
  const cleaned = parameterValues.length > 0
    ? parameterValues.join('\n\n')
    : text.replace(MARKUP_LINES, '').replace(ANY_TAG, '');
  return cleaned.trim() || null;
}
