import type { Line } from '@coleradar/shared'

// Encuentra las líneas que nombra el asistente en su respuesta ("tomá el 101 Negro", "la 140") para
// mostrarlas con su cartel de color. Los números sueltos son lo delicado: "Santiago al 700", "parada
// 7218" o "llamá al 147" no son líneas. Por eso un nombre que es solo un número (o una letra, como la K)
// cuenta únicamente con una palabra que lo anuncie ("el", "la", "línea"…) o si sigue a otra línea en
// una lista ("las líneas 103 Rojo, 129 y 135").

export type AnswerSegment = string | Line

/** "140" o "K": un nombre así de corto puede ser cualquier número o letra del texto. */
const BARE_NAME = /^(?:\d+|[A-Z])$/
/** Palabras que anuncian una línea justo antes de su nombre: "el 140", "la K", "línea 129". */
const ANNOUNCER = /(?:^|[^\p{L}])(?:el|la|los|las|l[ií]neas?|colectivos?|del|tom[aá]r?)\s+$/iu
/** Lo que puede haber entre dos líneas de una lista: comas, "y", "o" y colores sueltos ("y Negro"). */
const LIST_SEPARATOR = /^(?:[\s,]|\b(?:y|e|o|u)\b|\b(?:rojo|negro|verde)\b)*$/iu
/** Un número seguido de una unidad es una medida, no una línea: "los 120 metros", "las 12 hs". */
const UNIT_AFTER = /^\s*(?:m|mts?|metros?|km|min|minutos?|cuadras?|hs?|horas?|%)(?!\p{L})/iu
/** "103 Rojo y Negro": la segunda variante es otra línea, con el mismo número. */
const SECOND_VARIANT = /^(\s+y\s+)(rojo|negro|verde)\b/iu
const ANNOUNCER_LOOKBEHIND = 20

const VOWEL_VARIANTS: Record<string, string> = { a: '[aá]', e: '[eé]', i: '[ií]', o: '[oó]', u: '[uú]' }

/** Mayúsculas y sin tildes, para comparar "Línea de la Costa" con "Linea de la Costa". */
const toKey = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim()

/** El nombre como patrón: sin importar mayúsculas, tildes ni la cantidad de espacios. */
const toPattern = (name: string) =>
  toKey(name)
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/ /g, '\\s+')
    .replace(/[AEIOU]/g, (vowel) => VOWEL_VARIANTS[vowel.toLowerCase()])

function buildMatcher(lines: Line[]) {
  // Los nombres largos primero: "115 AEROPUERTO" antes que "115".
  const alternatives = [...lines]
    .sort((a, b) => b.name.length - a.name.length)
    .map(({ name }) => toPattern(name))
  // Ni pegado a otra palabra ni parte de una hora (12:03), una fecha (21/10) o un decimal (1,5).
  return new RegExp(`(?<![\\p{L}\\p{N}/:.,])(?:${alternatives.join('|')})(?![\\p{L}\\p{N}]|[:/,.]\\d)`, 'giu')
}

/** Parte la respuesta en texto y líneas, en el orden en que aparecen. */
export function splitLineMentions(text: string, lines: Line[]): AnswerSegment[] {
  if (lines.length === 0) return [text]

  const linesByKey = new Map(lines.map((line) => [toKey(line.name), line]))
  const segments: AnswerSegment[] = []
  let textStart = 0
  let lastLineEnd: number | null = null

  const pushLine = (line: Line, start: number, end: number) => {
    if (start > textStart) segments.push(text.slice(textStart, start))
    segments.push(line)
    textStart = end
    lastLineEnd = end
  }

  for (const match of text.matchAll(buildMatcher(lines))) {
    const start = match.index
    if (start < textStart) continue
    const line = linesByKey.get(toKey(match[0]))
    if (!line) continue

    if (BARE_NAME.test(line.name)) {
      // Una letra suelta solo en mayúscula: "la K", no la "k" de "km".
      const isExactLetter = !/^[A-Z]$/.test(line.name) || match[0] === line.name
      const isAnnounced = ANNOUNCER.test(text.slice(Math.max(0, start - ANNOUNCER_LOOKBEHIND), start))
      const continuesList = lastLineEnd !== null && LIST_SEPARATOR.test(text.slice(lastLineEnd, start))
      const isMeasure = UNIT_AFTER.test(text.slice(start + match[0].length))
      if (!isExactLetter || isMeasure || !(isAnnounced || continuesList)) continue
    }

    let end = start + match[0].length
    pushLine(line, start, end)

    const [number] = line.name.split(' ')
    const second = SECOND_VARIANT.exec(text.slice(end))
    const secondLine = second && linesByKey.get(toKey(`${number} ${second[2]}`))
    if (second && secondLine && secondLine !== line) {
      segments.push(second[1])
      textStart = end + second[1].length
      end = textStart + second[2].length
      pushLine(secondLine, textStart, end)
    }
  }

  if (textStart < text.length) segments.push(text.slice(textStart))
  return segments
}
