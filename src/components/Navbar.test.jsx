import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { LanguageProvider } from '../context/LanguageContext'
import { STORAGE_KEY } from '../i18n'
import Navbar from './Navbar'

function renderNavbar() {
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <Navbar />
      </LanguageProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  localStorage.clear()
})

describe('Navbar til almashtirgich', () => {
  it('boshlanishida joriy til ko\'rsatiladi', () => {
    renderNavbar()
    expect(screen.getByRole('button', { name: /Русский/i })).toBeInTheDocument()
  })

  it('bosilganda to\'rtta til variantini ochadi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))

    expect(screen.getByRole('option', { name: /Русский/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /O'zbekcha/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /English/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /中文/ })).toBeInTheDocument()
  })

  it('til tanlanganda menyu matnlari o\'zgaradi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    expect(screen.getByText('О компании')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    await user.click(screen.getByRole('option', { name: /English/ }))

    expect(screen.getByText('About')).toBeInTheDocument()
    expect(screen.queryByText('О компании')).not.toBeInTheDocument()
  })

  it('tanlangan tilni localStorage ga yozadi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    await user.click(screen.getByRole('option', { name: /O'zbekcha/ }))

    expect(localStorage.getItem(STORAGE_KEY)).toBe('uz')
  })

  it('Escape bosilganda menyu yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('har bir variant o\'zining SVG bayrog\'ini <img> sifatida ko\'rsatadi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))

    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(4)

    const flagSrcs = options.map((option) => {
      const img = option.querySelector('img')
      expect(img).toBeInTheDocument()
      expect(img).toHaveAttribute('alt', '')
      return img.getAttribute('src')
    })

    // To'rttala bayroq har xil SVG assetga ishora qilishi kerak — masalan,
    // gb.svg (en) va cn.svg (zh) chalkashib ketmasligi shu yerda tutiladi.
    expect(new Set(flagSrcs).size).toBe(4)
  })
})
