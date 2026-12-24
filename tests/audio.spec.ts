import { test, expect, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { clips } from '../src/soundCues.ts'
import { missions } from '../src/missions.ts'

const url = pathToFileURL(resolve('dist/index.html')).href
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const toggle = (page: Page, name: string) => page.getByRole('switch', { name, exact: true })

declare global {
  interface Window {
    readings: string[]
    sources: number[]
    stops: number
  }
}

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  page.on('request', (req) => expect(req.url()).not.toMatch(/^https?:/))
  await page.addInitScript(() => {
    window.readings = []
    const local = { lang: 'fr-FR', localService: true }
    const remote = { lang: 'fr-FR', localService: false }
    Object.defineProperty(window, 'speechSynthesis', {
      value: Object.assign(new EventTarget(), {
        getVoices: () => [remote, local],
        speak: (line: SpeechSynthesisUtterance) => {
          if (line.voice !== local) throw Error('Mauvaise voix')
          window.readings.push(line.text)
        },
        cancel: () => window.readings.push('stop'),
      }),
    })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        constructor(public text: string) {}
      },
    })
    window.sources = []
    window.stops = 0
    const { start, stop } = AudioBufferSourceNode.prototype
    AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
      window.sources.push(offset ?? 0)
      return start.call(this, when, offset, duration)
    }
    AudioBufferSourceNode.prototype.stop = function (when) {
      window.stops++
      return stop.call(this, when)
    }
  })
  await page.goto(url)
})

test('Écouter la consigne puis l’indice, arrêter et changer de mission en lecture auto', async ({ page }) => {
  const log = () => page.evaluate(() => window.readings)
  await button(page, 'Écouter la consigne').click()
  expect(await log()).toEqual([missions[0].goal])
  await button(page, 'Arrêter la lecture').click()
  await button(page, 'Un indice').click()
  await button(page, 'Écouter l’indice').click()
  expect(await log()).toEqual([missions[0].goal, 'stop', missions[0].hint])
  await button(page, 'Réglages').click()
  await expect.poll(async () => (await log()).at(-1)).toBe('stop')
  await toggle(page, 'Lecture auto').click()
  await toggle(page, 'Effets sonores').click()
  await page.locator('.grades button').nth(1).click()
  await expect.poll(async () => (await log()).at(-1)).toBe(missions[3].goal)
  await button(page, 'Un indice').click()
  await expect.poll(async () => (await log()).at(-1)).toBe(missions[3].hint)
  await button(page, 'Lancer').click()
  await expect.poll(async () => (await log()).at(-1)).toBe('stop')
  await page.getByRole('slider').press('End')
  await expect.poll(async () => (await log()).at(-1)).toBe(await page.locator('.status p').innerText())
  await page.reload()
  await expect.poll(log).toEqual([missions[3].goal])
  await button(page, 'Réglages').click()
  await expect(toggle(page, 'Lecture auto')).toBeChecked()
  await expect(toggle(page, 'Effets sonores')).not.toBeChecked()
})

test('Voix chargées en différé et absence de voix française locale', async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(speechSynthesis, 'getVoices', {
      configurable: true,
      value: () => [{ lang: 'fr-FR', localService: false }],
    })
  })
  await button(page, 'Écouter la consigne').click()
  await expect(page.getByRole('status')).toContainText('Aucune voix française locale')
  expect(await page.evaluate(() => window.readings)).toEqual([])
  await button(page, 'À droite').click()
  await button(page, 'Lancer').click()
  await page.getByRole('slider').press('End')
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
  await page.reload()
  await page.evaluate(() => {
    const original = speechSynthesis.getVoices
    speechSynthesis.getVoices = () => []
    window.addEventListener('loadedvoices', () => {
      speechSynthesis.getVoices = original
      speechSynthesis.dispatchEvent(new Event('voiceschanged'))
    })
  })
  await button(page, 'Écouter la consigne').click()
  await page.evaluate(() => window.dispatchEvent(new Event('loadedvoices')))
  expect(await page.evaluate(() => window.readings)).toEqual([missions[0].goal])
})

test('Vraie banque MP3, effets synchronisés, pause et coupure persistante', async ({ page }) => {
  const log = () => page.evaluate(() => window.sources)
  await button(page, 'À droite').click()
  await expect.poll(log).toContain(clips.peg[0])
  await button(page, 'Lancer').click()
  await expect.poll(log).toContain(clips.roll[0])
  await button(page, 'Pause').click()
  await expect.poll(() => page.evaluate(() => window.stops)).toBeGreaterThan(0)
  await button(page, 'Suite').click()
  await expect.poll(log).toContain(clips.star[0])
  expect(await log()).toContain(clips.knock[0])
  expect(await log()).toContain(clips.bite[0])
  await button(page, 'Réglages').click()
  await toggle(page, 'Effets sonores').click()
  await page.reload()
  await button(page, 'À droite').click()
  await button(page, 'Lancer').click()
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
  expect(await log()).toEqual([])
})

test('Favicon SVG dédiée et ressources utilisables sans réseau', async ({ page }) => {
  const icon = await page.locator('link[rel=icon]').getAttribute('href')
  expect(icon).toMatch(/^data:image\/svg\+xml,/)
  expect(decodeURIComponent(icon!)).toContain('Engrenage de PokéMéca')
  const samples = await page.evaluate(async (clips) => {
    const ctx = new AudioContext()
    const audio = await ctx.decodeAudioData(
      await (
        await fetch(
          document
            .querySelector('script[type=module]')!
            .textContent!.match(/data:audio\/[a-z\d]+;base64,[A-Za-z\d+/=]+/)![0],
        )
      ).arrayBuffer(),
    )
    const data = audio.getChannelData(0)
    await ctx.close()
    return Object.entries(clips).filter(([, [start, len]]) => {
      const slot = data.slice(
        Math.floor(start * audio.sampleRate),
        Math.floor((start + len) * audio.sampleRate),
      )
      return start + len > audio.duration || !slot.some((x) => Math.abs(x) > 0.04)
    })
  }, clips)
  expect(samples).toEqual([])
})
