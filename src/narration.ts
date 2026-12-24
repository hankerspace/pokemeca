// Exclure les voix distantes pour que le jeu reste utilisable sans réseau.
export function localFrench<T extends Pick<SpeechSynthesisVoice, 'localService' | 'lang'>>(voices: T[]) {
  const local = voices.filter((v) => v.localService && /^fr([-_]|$)/i.test(v.lang))
  return local.find((v) => /^fr[-_]fr$/i.test(v.lang)) ?? local[0]
}

export function spoken(text: string) {
  return text
    .replace(/(\d+)\s*kg\b/g, (_, n) => n + (n === '1' ? ' kilogramme' : ' kilogrammes'))
    .replaceAll('×', 'fois')
    .replaceAll('« ', '')
    .replaceAll(' »', '')
}
