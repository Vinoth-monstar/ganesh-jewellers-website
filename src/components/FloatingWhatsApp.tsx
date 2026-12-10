import { whatsappUrl } from '@/content/site'
import { track } from '@/lib/tracking'
import { WhatsAppIcon } from './WhatsAppIcon'

export function FloatingWhatsApp() {
  return (
    <a
      className="floating-whatsapp"
      href={whatsappUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp us"
      onClick={() => track('whatsapp_click', 'floating-button')}
    >
      <WhatsAppIcon size={30} />
      <span className="floating-whatsapp-label" aria-hidden="true">
        WhatsApp us
      </span>
    </a>
  )
}
