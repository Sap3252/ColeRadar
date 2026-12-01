// El Ente escribe las líneas a su manera ("Líneas 102R y 145 133", "línea 143 136 137 R/N") y la API
// municipal las llama "102 ROJO", "145 133 SOLDINI" o "143 136 137 NEGRO". Para unirlas se compara el
// número de cada línea, sin el color ni el ramal: por eso a veces se sugieren de más (el admin revisa).

/** Minúsculas y sin tildes: "Líneas" → "lineas". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Lo que identifica a una línea en un texto: sus números iniciales ("145 133 SOLDINI" → "145 133") o,
 * si no tiene números, el nombre completo ("ENLACE URIBURU", "K").
 */
function getLineKey(lineName: string): { key: string; isNumber: boolean } {
  const words = normalize(lineName).split(/\s+/);
  const firstNonNumber = words.findIndex((word) => !/^\d+$/.test(word));
  const numbers = firstNonNumber === -1 ? words : words.slice(0, firstNonNumber);
  return numbers.length > 0 ? { key: numbers.join(' '), isNumber: true } : { key: words.join(' '), isNumber: false };
}

function buildLinePattern({ key, isNumber }: { key: string; isNumber: boolean }): RegExp {
  const words = escapeRegExp(key).replace(/ /g, '\\s+');
  // Un número puede venir pegado a la letra del color ("102R"); un nombre tiene que estar suelto.
  const end = isNumber ? '(?!\\d)' : '(?![a-z0-9])';
  return new RegExp(`(?<![a-z0-9])${words}${end}`);
}

/**
 * Los fragmentos que hablan de líneas: lo que sigue a "línea" o "líneas" hasta el próximo signo
 * (":", ".", ";" o paréntesis). Así no se confunde una altura ("San Lorenzo al 1300") con una línea.
 */
function findLineFragments(text: string): string {
  return [...text.matchAll(/\blineas?\b([^.:;()\n]*)/g)].map(([, fragment]) => fragment).join('\n');
}

/** Las líneas de lineNames que nombra el texto, en el orden de lineNames. */
export function findMentionedLines(text: string, lineNames: string[]): string[] {
  const normalizedText = normalize(text);
  const lineFragments = findLineFragments(normalizedText);

  return lineNames.filter((lineName) => {
    const lineKey = getLineKey(lineName);
    // Los números solo se buscan cerca de la palabra "línea"; los nombres, en todo el texto.
    const searchIn = lineKey.isNumber ? lineFragments : normalizedText;
    return buildLinePattern(lineKey).test(searchIn);
  });
}
