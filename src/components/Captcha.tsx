import { useEffect, useRef, useState } from 'react'

declare global {
  interface Window { hcaptcha?: { render: (element: HTMLElement, options: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void; 'error-callback': () => void; theme: string; size: string }) => string; remove: (id: string) => void } }
}
export function Captcha({ siteKey, onToken }: { siteKey: string; onToken: (token: string) => void }) {
  const element = useRef<HTMLDivElement>(null)
  const callback = useRef(onToken)
  callback.current = onToken
  const [error, setError] = useState('')
  useEffect(() => {
    let widget: string | undefined
    let cancelled = false
    function render() {
      if (cancelled || !element.current || !window.hcaptcha || widget) return
      widget = window.hcaptcha.render(element.current, { sitekey: siteKey, theme: 'light', size: 'compact', callback: token => { callback.current(token); setError('') }, 'expired-callback': () => callback.current(''), 'error-callback': () => { callback.current(''); setError('The security check is unavailable. Please contact us on WhatsApp or call.') } })
    }
    let script = document.querySelector<HTMLScriptElement>('script[data-ganesh-captcha]')
    if (!script) {
      script = document.createElement('script')
      script.src = 'https://js.hcaptcha.com/1/api.js?render=explicit'
      script.async = true
      script.dataset.ganeshCaptcha = 'true'
      document.head.appendChild(script)
    }
    script.addEventListener('load', render)
    const failed = () => setError('The security check could not load. Please contact us on WhatsApp or call.')
    script.addEventListener('error', failed)
    render()
    return () => { cancelled = true; script?.removeEventListener('load', render); script?.removeEventListener('error', failed); if (widget && window.hcaptcha) window.hcaptcha.remove(widget) }
  }, [siteKey])
  return <div><div ref={element}/>{error && <p role="alert" className="field-error">{error}</p>}</div>
}
