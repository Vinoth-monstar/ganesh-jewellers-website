export type ConversionEvent = 'whatsapp_click' | 'call_click' | 'form_submit' | 'directions_click' | 'rates_section_view'
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }
export function track(event: ConversionEvent, source: string) {
  if (typeof window === 'undefined' || window.location.pathname !== '/') return
  window.dataLayer ??= []
  // Queue the same gtag command shape before and after the provider loads.
  window.gtag ??= function () { window.dataLayer?.push(arguments) }
  window.gtag('event', event, { source })
  window.dispatchEvent(new CustomEvent('ganesh:conversion', { detail: { event, source } }))
}
