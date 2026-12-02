import type { Line } from '@coleradar/shared';

// Encuentra líneas como las nombra la gente ("el 101", "la K", "102 rojo", "146N", "la de la costa")
// entre los nombres de la Municipalidad ("101 NEGRO", "K", "Linea de la Costa", "143 136 137 ROJO").

/** Palabras que la gente agrega al nombrar una línea y que no la identifican. */
const FILLER_WORDS = new Set(['el', 'la', 'los', 'las', 'de', 'del', 'linea', 'lineas', 'colectivo', 'bondi']);
const DIGITS_ONLY = /^\d+$/;

/** Minúsculas, sin tildes y separado en palabras. "146N" queda como "146 n", que coincide con "negro". */
function toWords(text: string): string[] {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/(\d)([a-z])/g, '$1 $2')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/**
 * Un número tiene que estar entero en el nombre (el 10 no es el 101); una palabra alcanza con que
 * sea el principio de alguna ("rojo", "r" o "aero" para "115 AEROPUERTO").
 */
function matchesWord(queryWord: string, nameWords: string[]): boolean {
  return DIGITS_ONLY.test(queryWord)
    ? nameWords.includes(queryWord)
    : nameWords.some((nameWord) => nameWord.startsWith(queryWord));
}

/** Las líneas que tienen todas las palabras buscadas: primero la que coincide exacta ("115" antes que "115 AEROPUERTO"). */
export function searchLines(lines: Line[], text: string): Line[] {
  const queryWords = toWords(text).filter((word) => !FILLER_WORDS.has(word));
  if (queryWords.length === 0) return [];

  const exactName = queryWords.join(' ');
  return lines
    .map((line) => {
      const words = toWords(line.name);
      return { line, words, isExact: words.join(' ') === exactName };
    })
    .filter(({ words }) => queryWords.every((queryWord) => matchesWord(queryWord, words)))
    .sort((a, b) => Number(b.isExact) - Number(a.isExact) || a.line.name.localeCompare(b.line.name))
    .map(({ line }) => line);
}
