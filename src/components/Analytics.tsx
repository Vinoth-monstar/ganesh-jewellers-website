import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'

/** Only public-page activity is sent; enquiry content and staff pages are excluded. */
export function Analytics({ measurementId }: { measurementId: string }) {
  const pathname = useRouterState({ select: state => state.location.pathname })
  useEffect(() => {
    if (!/^G-[A-Z0-9]+$/.test(measurementId)) return
    // Also suppress provider history events after a visitor enters the staff area.
    Object.assign(window, { [`ga-disable-${measurementId}`]: pathname !== '/' })
    if (pathname !== '/') return
    window.dataLayer ??= []
    window.gtag ??= function () { window.dataLayer?.push(arguments) }
    if (!document.querySelector('script[data-ganesh-analytics]')) {
      window.gtag('js', new Date())
      window.gtag('config', measurementId, { send_page_view: false })
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
      script.dataset.ganeshAnalytics = 'true'
      document.head.appendChild(script)
    }
    window.gtag('event', 'page_view', { send_to: measurementId, page_location: `${window.location.origin}/`, page_path: '/', page_title: document.title })
  }, [measurementId, pathname])
  return null
}
