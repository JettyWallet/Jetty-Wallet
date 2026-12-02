// Iniciales de un nombre para los avatares: "Ana Pérez" → "AP".
// Con count = 1 devuelve solo la primera ("A"). Si el nombre tiene dos o más
// palabras, usa la primera y la última ("Ana María Pérez" → "AP").
// Devuelve "" si el nombre está vacío.
export function getInitials(name: string, count: 1 | 2 = 2): string {
    const words = name.trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) return ''

    // Array.from separa por caracteres reales (no parte emojis ni letras raras)
    const first = (word: string) => Array.from(word)[0].toUpperCase()

    if (count === 1 || words.length === 1) return first(words[0])
    return first(words[0]) + first(words[words.length - 1])
}
