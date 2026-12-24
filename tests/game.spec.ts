import { test, expect, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { missions } from '../src/missions.ts'

const url = pathToFileURL(resolve('dist/index.html')).href
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function run(page: Page) {
  await button(page, 'Lancer').click()
  const progress = page.getByRole('slider')
  await progress.press('End')
}

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  page.on('request', (req) => expect(req.url()).not.toMatch(/^https?:/))
  await page.goto(url)
  await expect(page.locator('.scene')).toBeVisible()
})

test('GS · deux essais, aide, ralenti et sauvegarde hors connexion', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    await run(page)
    await expect(page.locator('.status h1')).toHaveText('Encore un essai ?')
    if (!i) await button(page, 'Modifier').click()
  }
  await button(page, 'Aide-moi').click()
  await button(page, 'Lancer').click()
  await button(page, 'Pause').click()
  const range = page.getByRole('slider')
  const value = Number(await range.inputValue())
  await button(page, 'Image suivante').click()
  await expect(range).toHaveValue(String(value + 1))
  await button(page, 'Image précédente').click()
  await expect(range).toHaveValue(String(value))
  await button(page, 'Suite').click()
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
  await expect(button(page, '1 étoile')).toBeVisible()
  await button(page, 'Revoir').click()
  await expect(button(page, 'Ralenti')).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('slider').press('End')
  await expect(button(page, '1 étoile')).toBeVisible()
  await button(page, 'Suite').click()
  await page.reload()
  await expect(page.locator('.status h1')).toHaveText('La pomme de Pikachu')
  await button(page, 'Album').click()
  await button(page, 'Mes Pokémon').click()
  await expect(page.locator('.dex button:enabled')).toHaveCount(15)
})

test('Les 30 machines se terminent avec les contrôles du jeu', async ({ page }) => {
  test.setTimeout(90000)
  for (const [i, m] of missions.entries()) {
    await expect(page.locator('.status h1')).toHaveText(m.title)
    await button(page, 'Un indice').click()
    for (let n = 0; n <= m.solution.length; n++) {
      await button(page, 'Aide-moi').click()
      if ((await page.locator('.status p').innerText()).includes('Essaie maintenant')) break
    }
    await run(page)
    await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
    await expect(page.locator('.stars')).toHaveText(String(i + 1))
    if (i < missions.length - 1) await button(page, 'Suite').click()
  }
  await page.reload()
  await expect(button(page, missions.length + ' étoiles')).toBeVisible()
  await button(page, 'Album').click()
  await expect(page.locator('dialog .row')).toHaveCount(missions.length)
  await button(page, 'Mes Pokémon').click()
  await expect(page.locator('.dex button:enabled')).toHaveCount(151)
})

test('Contrôle direct des fils, des roues et de l’interrupteur', async ({ page }) => {
  await button(page, 'Missions').click()
  await button(page, 'CM2').click()
  await page.locator('.row').filter({ hasText: 'Libère Pikachu' }).click()
  for (const name of [
    'Engrenage 1',
    'Fil 2',
    'Fil 3',
    'Fil 3',
    'Fil 3',
    'Fil 5',
    'Fil 6',
    'Fil 6',
    'Interrupteur 8',
    'Fil 9',
  ]) {
    await button(page, name).click()
  }
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
})

test('Atelier libre · glisser, modifier, sauvegarder et rouvrir', async ({ page }) => {
  await button(page, 'Atelier libre').click()
  const plank = button(page, 'Planche 1').first()
  const box = await plank.boundingBox()
  if (!box) throw Error('Planche absente')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 64, box.y + box.height / 2 + 14, { steps: 10 })
  await page.mouse.up()
  expect((await plank.boundingBox())!.x).toBeGreaterThan(box.x + 50)
  await button(page, 'Ajouter').click()
  await button(page, 'Aimant').click()
  await button(page, 'Ajouter').click()
  await button(page, 'Départ').click()
  await button(page, 'Bille en acier').click()
  await button(page, 'Garder').click()
  await button(page, 'Retirer').click()
  await page.reload()
  await button(page, 'Album').click()
  await page.locator('.row').filter({ hasText: 'Invention 1' }).click()
  await expect(page.locator('.chooser')).toContainText('Aimant 3')
  await button(page, 'Ajouter').click()
  await button(page, 'Départ').click()
  await expect(button(page, 'Bille en acier')).toHaveAttribute('aria-pressed', 'true')
})

test('Téléphone · jeu tactile et changement de classe', async ({ browser }) => {
  const page = await browser.newPage({
    offline: true,
    viewport: { width: 375, height: 720 },
    hasTouch: true,
    isMobile: true,
  })
  await page.goto(url)
  await button(page, 'À droite').tap()
  await button(page, 'Lancer').tap()
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
  await button(page, 'Réglages').tap()
  await page.locator('.grades button').filter({ hasText: 'CE2' }).tap()
  await expect(page.locator('.status h1')).toHaveText('La bascule de Pikachu')
  await page.locator('.chooser button').last().tap()
  await button(page, 'À droite').tap()
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
  for (const [width, height] of [
    [320, 600],
    [375, 720],
    [844, 390],
    [768, 1024],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.close()
})
test('Sur un écran vertical, les fils agrandis répondent au toucher', async ({ browser }) => {
  const page = await browser.newPage({
    offline: true,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await page.goto(url)
  await button(page, 'Missions').tap()
  await button(page, 'CM2').tap()
  await page.locator('.row').filter({ hasText: 'La porte du laboratoire' }).tap()
  for (const name of ['Engrenage 1', 'Fil 1', 'Interrupteur 2', 'Fil 5']) {
    const b = button(page, name)
    expect((await b.boundingBox())!.width).toBeGreaterThan(36)
    await b.tap()
  }
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
  await page.close()
})

test('Atelier vide · construire une machine de quatre pièces puis corriger le sens de rotation', async ({
  page,
}) => {
  await button(page, 'Atelier libre').click()
  await button(page, 'Ajouter').click()
  await button(page, 'Modèles').click()
  await button(page, 'Atelier vide').click()
  for (const name of ['Levier', 'Engrenage', 'Circuit', 'Pince']) {
    await button(page, 'Ajouter').click()
    await button(page, name).click()
  }
  await run(page)
  await expect(page.locator('.status p')).toContainText('à l’envers')
  await button(page, 'Modifier').click()
  await page.locator('.chooser button').filter({ hasText: 'Engrenage' }).click()
  await button(page, '3 roues').click()
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Cible atteinte !')
})
test('Téléphone · débrancher et rebrancher la pince, retrouver la chaîne dans l’album', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 })
  await button(page, 'Atelier libre').click()
  await button(page, 'Ajouter').click()
  await button(page, 'Modèles').click()
  await button(page, 'La grande réaction en chaîne').click()
  for (const [width, height] of [
    [320, 600],
    [844, 390],
    [375, 720],
  ]) {
    await page.setViewportSize({ width, height })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.locator('.chooser button').filter({ hasText: 'Pince' }).click()
  await button(page, 'Relier').click()
  const wire = page.locator('.linkRow').filter({ hasText: 'Engrenage 2 → Pince 5' })
  await expect(wire).toContainText('Débrancher')
  await wire.click()
  await run(page)
  await expect(page.locator('.status p')).toContainText('débranchée')
  await button(page, 'Modifier').click()
  await button(page, 'Relier').click()
  await expect(wire).toContainText('Relier')
  await wire.click()
  await button(page, 'Garder').click()
  await button(page, 'Retirer').click()
  await page.reload()
  await button(page, 'Album').click()
  await page.locator('.row').filter({ hasText: 'Invention 1' }).click()
  await expect(page.locator('.chooser button')).toHaveCount(7)
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Cible atteinte !')
})
test('Défis en chaîne · rétablir les deux contacts du circuit à la main', async ({ page }) => {
  await button(page, 'Missions').click()
  await button(page, 'Défis en chaîne · 6 missions').click()
  await expect(page.locator('.row:not(.labrow)')).toHaveCount(6)
  await page.locator('.row').filter({ hasText: 'La barrière électrique' }).click()
  await button(page, 'Fermer').click()
  await run(page)
  await expect(page.locator('.status p')).toContainText('fil du bas')
  await button(page, 'Modifier').click()
  await button(page, 'Tourner le fil').click()
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
})

test('Atelier libre · monter une poulie, changer la masse et décrocher la corde', async ({ page }) => {
  await button(page, 'Atelier libre').click()
  await button(page, 'Ajouter').click()
  await button(page, 'Modèles').click()
  await button(page, 'Atelier vide').click()
  for (const kind of ['Poulie', 'Corde', 'Contrepoids', 'Pince']) {
    await button(page, 'Ajouter').click()
    await button(page, kind).click()
  }
  await run(page)
  await expect(page.locator('.status p')).toContainText('trop léger')
  await button(page, 'Modifier').click()
  await page.locator('.chooser button').filter({ hasText: 'Contrepoids' }).click()
  await button(page, 'Alourdir').click()
  await button(page, 'Alourdir').click()
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Cible atteinte !')
  await button(page, 'Modifier').click()
  await button(page, 'Garder').click()
  await button(page, 'Relier').click()
  await page.locator('.linkRow').filter({ hasText: 'Contrepoids 3 → Corde 2' }).click()
  await run(page)
  await expect(page.locator('.status p')).toContainText('incomplet')
  await page.reload()
  await button(page, 'Album').click()
  await page.locator('dialog .row').filter({ hasText: 'Invention 1' }).click()
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Cible atteinte !')
})

test('Téléphone · déclencher les deux poulies sans aide, de la masse à la longueur', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 })
  await button(page, 'Missions').click()
  await button(page, 'Poulies et cordes · 6 missions').click()
  await expect(page.locator('dialog .row:not(.labrow)')).toHaveCount(6)
  await page.locator('dialog .row').filter({ hasText: 'La relève des deux caisses' }).click()
  await button(page, 'Alourdir').click()
  await page.locator('.chooser button').filter({ hasText: 'Poulie 2' }).click()
  await button(page, '2 brins').click()
  await page.locator('.chooser button').filter({ hasText: 'Corde 3' }).click()
  await button(page, 'Raccourcir').click()
  for (const [width, height] of [
    [320, 600],
    [844, 390],
    [375, 720],
  ]) {
    await page.setViewportSize({ width, height })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await run(page)
  await expect(page.locator('.status h1')).toHaveText('Bravo, mission réussie !')
})
