import { expect, test } from '@playwright/test'

test.describe('Portfolio E2E', () => {
  test('renders home hero, contact section, and has no resume link', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Saarthak Gupta' })).toBeVisible()
    await expect(page.getByText(/Software Engineer II @ Addepar/i).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Get in touch' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Resume/i })).toHaveCount(0)
  })

  test('navigates across pages and filters projects with clean URLs', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Projects', exact: true }).click()
    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.getByRole('heading', { name: 'Projects', level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Q-slope Calculator' })).toBeVisible()

    await page.getByRole('button', { name: 'Blockchain' }).click()
    await expect(page.getByRole('heading', { name: 'Decentralized eVoting dApp' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Q-slope Calculator' })).toHaveCount(0)

    await page.getByRole('link', { name: 'Experience', exact: true }).click()
    await expect(page).toHaveURL(/\/experience$/)
    await expect(page.getByText('Addepar Inc.')).toBeVisible()

    await page.getByRole('link', { name: 'Research', exact: true }).click()
    await expect(page).toHaveURL(/\/publications$/)
    await expect(page.getByText(/modified Q-slope assessment/i)).toBeVisible()
  })

  test('redirects legacy #/blog route to /posts and persists bookmarks', async ({ page }) => {
    await page.goto('/#/blog')
    await expect(page).toHaveURL(/\/posts$/)
    await expect(
      page.getByText(/Feature Flags in Spring Boot using Aspect-Oriented Programming/i),
    ).toBeVisible()

    await page.getByRole('button', { name: /Bookmark Feature Flags/i }).click()
    await page.getByRole('link', { name: 'Sign in' }).first().click()
    await expect(page).toHaveURL(/\/account$/)
    await expect(
      page.getByText(/Feature Flags in Spring Boot using Aspect-Oriented Programming/i),
    ).toBeVisible()
  })

  test('toggles theme and language', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/dark/)

    await page.getByRole('button', { name: /Switch to light mode/i }).click()
    await expect(page.locator('html')).not.toHaveClass(/dark/)

    await page.getByRole('button', { name: /Switch language/i }).click()
    await expect(page.getByRole('link', { name: 'प्रोजेक्ट्स', exact: true })).toBeVisible()
  })

  test('opens mobile navigation menu on small viewports', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const toggle = page.getByRole('button', { name: /Toggle menu/i })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  })

  test('opens command palette and navigates to a shareable post URL', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /Open command palette/i }).click()
    const dialog = page.getByRole('dialog', { name: 'Command palette' })
    await expect(dialog).toBeVisible()

    await dialog.getByPlaceholder(/Jump to page/i).fill('Feature Flags')
    await dialog.getByRole('button', { name: /Feature Flags in Spring Boot/i }).click()
    await expect(page).toHaveURL(/\/posts\/feature-flags-in-spring-boot-using-aop$/)
    await expect(page.getByRole('link', { name: /All posts/i })).toBeVisible()
  })

  test('navigates to guestbook page', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Guestbook', exact: true }).click()
    await expect(page).toHaveURL(/\/guestbook$/)
    await expect(page.getByRole('heading', { name: 'Guestbook', level: 1 })).toBeVisible()
  })
})
