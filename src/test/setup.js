import '@testing-library/jest-dom/vitest'

// Node 26 `globalThis` ga `localStorage` va `sessionStorage` qo'shdi, lekin
// `--localstorage-file` bayrog'i berilmasa ular `undefined` qaytaradi.
// Vitest 4 ning populateGlobal funksiyasi jsdom oynasidagi kalitni
// `globalThis` da allaqachon mavjud bo'lsa NUSXALAMAYDI (o'zining qattiq
// yozilgan KEYS ro'yxatida bo'lmasa) — `localStorage` esa o'sha ro'yxatda
// yo'q. Natijada jsdom ning haqiqiy Storage'i testlarga yetib bormaydi va
// `localStorage.clear()` "Cannot read properties of undefined" bilan yiqiladi.
//
// Shart tekshiruvi ataylab: Node yoki Vitest bu nomuvofiqlikni tuzatgan
// versiyada polifil o'zini o'chiradi va haqiqiy implementatsiya ishlaydi.
class MemoryStorage {
  #data = new Map()

  get length() {
    return this.#data.size
  }

  key(index) {
    return [...this.#data.keys()][index] ?? null
  }

  getItem(key) {
    const k = String(key)
    return this.#data.has(k) ? this.#data.get(k) : null
  }

  setItem(key, value) {
    this.#data.set(String(key), String(value))
  }

  removeItem(key) {
    this.#data.delete(String(key))
  }

  clear() {
    this.#data.clear()
  }
}

for (const key of ['localStorage', 'sessionStorage']) {
  if (!globalThis[key]) {
    Object.defineProperty(globalThis, key, {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    })
  }
}
