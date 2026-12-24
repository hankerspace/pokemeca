import { names } from './names'
const files = import.meta.glob('./assets/pokemon/*.webp', { eager: true, import: 'default' }) as Record<
  string,
  string
>
export const pokedex = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([file, photo], i) => {
    const number = file.split('/').pop()!.slice(0, 3)
    if (Number(number) !== i + 1) throw Error('Illustration manquante ' + (i + 1))
    return { id: i + 1, number, name: names[i], photo }
  })
export const pokemon = (id: number) => pokedex[id - 1]
