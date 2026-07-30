import { useEffect, useState } from 'react'

// deps o'zgarganda qayta so'raydi. `alive` bayrog'i komponent unmount
// bo'lgach setState chaqirilmasligini ta'minlaydi.
export function useApi(fetcher, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)

    fetcher()
      .then((result) => {
        if (!alive) return
        setData(result)
      })
      .catch((err) => {
        if (!alive) return
        setError(err)
        setData(null)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading, error }
}
