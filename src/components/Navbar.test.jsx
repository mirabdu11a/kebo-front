import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { LanguageProvider } from '../context/LanguageContext'
import i18n, { STORAGE_KEY, DEFAULT_LANGUAGE } from '../i18n'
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
  // `i18n` — modul darajasidagi singleton, testlar orasida avtomatik
  // tiklanmaydi. localStorage.clear() faqat LanguageProvider ning o'z
  // React holatini (tugma yorlig'i/bayrog'i) qayta tiklaydi — lekin
  // avvalgi testda changeLanguage() chaqirilgan bo'lsa, t() hali ham
  // o'sha tilni qaytaraveradi. Shu sabab quyidagi qatorsiz "О компании"
  // kabi ruscha matnga tayangan testlar tartibga qarab yiqilishi mumkin.
  i18n.changeLanguage(DEFAULT_LANGUAGE)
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

describe('Navbar hamburger menyusi', () => {
  it('boshlanishida menyu yopiq', () => {
    renderNavbar()
    const toggle = screen.getByRole('button', { name: 'Меню' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('bosilganda ochiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))

    expect(screen.getByRole('button', { name: 'Меню' }))
      .toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByTestId('nav-menu')).toHaveClass('nav-links--open')
  })

  it('havola bosilganda yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))
    await user.click(screen.getByText('Каталог'))

    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('Escape bosilganda yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))
    await user.keyboard('{Escape}')

    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('til dropdowni ochilganda menyu yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))
    expect(screen.getByTestId('nav-menu')).toHaveClass('nav-links--open')

    await user.click(screen.getByRole('button', { name: /Русский/i }))

    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('menyu ochilganda til dropdowni yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Меню' }))

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('menyu klaviatura bilan ochilganda ham til dropdowni yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    // Yuqoridagi sichqoncha testi `toggleMenu` dagi setLangOpen(false) ni
    // aslida tekshirmaydi: `user.click` `mousedown` yuboradi, hamburger esa
    // `langRef` tashqarisida, shuning uchun til dropdownini useDismissable
    // baribir yopadi. Klaviatura yo'li `mousedown` yubormaydi — o'sha qatorni
    // faqat shu test qo'riqlaydi.
    const toggle = screen.getByRole('button', { name: 'Меню' })
    toggle.focus()
    await user.keyboard('{Enter}')

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(screen.getByTestId('nav-menu')).toHaveClass('nav-links--open')
  })

  it('tugma qayta bosilganda yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))
    expect(screen.getByTestId('nav-menu')).toHaveClass('nav-links--open')

    // Bu test aynan useDismissable tuzog'ini qo'riqlaydi: agar menuRef
    // `nav-body` o'rniga `<ul>` ga biriktirilsa, tugma panel tashqarisida
    // qoladi. Shunda `mousedown` (u `click` dan oldin ishlaydi) onClose ni
    // chaqirib menyuni yopadi, keyin tugmaning onClick i uni qayta ochib
    // qo'yadi — ya'ni menyuni tugma bilan yopib bo'lmaydi.
    await user.click(screen.getByRole('button', { name: 'Меню' }))

    expect(screen.getByRole('button', { name: 'Меню' }))
      .toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('tashqariga bosilganda yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))
    expect(screen.getByTestId('nav-menu')).toHaveClass('nav-links--open')

    await user.click(document.body)

    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('menyu havolalari yopiq holatda ham DOM da qoladi', () => {
    renderNavbar()
    // Ko'rinishni CSS boshqaradi; havolalar hech qachon DOM dan chiqmaydi,
    // aks holda ≥992px da ular yo'qolib qolardi.
    expect(screen.getByText('О компании')).toBeInTheDocument()
    expect(screen.getByText('Каталог')).toBeInTheDocument()
  })
})
