import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { CheckCheck, MessageCircle, Phone, Upload, X } from 'lucide-react'
import {
  afterFormMessage,
  lookingForOptions,
  shop,
  whatsappUrl,
} from '@/content/site'
import { useAction } from '@/lib/actions'
import { enquiryInput, photoProblem } from '@/lib/inputs'
import { invalidInput, validateInput } from '@/lib/monstarx/validation'
import { compressPhotos } from '@/lib/photo-compression'
import { checkEnquiry, prepareEnquiry, submitEnquiry } from '@/server/enquiries'
import { track } from '@/lib/tracking'
import { SectionLabel } from './Brand'
import { Captcha } from './Captcha'
import { WhatsAppIcon } from './WhatsAppIcon'

type Ticket = { id: string; receipt: string }
type Draft = {
  name: string
  phone: string
  lookingFor: string
  message: string
}
export function Contact() {
  const [draft, setDraft] = useState<Draft>({
    name: '',
    phone: '',
    lookingFor: lookingForOptions[0],
    message: '',
  })
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState('')
  const [website, setWebsite] = useState('')
  const [captcha, setCaptcha] = useState('')
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [prepared, setPrepared] = useState(false)
  const [siteKey, setSiteKey] = useState('')
  const [savedName, setSavedName] = useState('')
  const [locked, setLocked] = useState(false)
  const [status, setStatus] = useState('')
  const started = useRef(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const formPanel = useRef<HTMLDivElement>(null)
  const contactCopy = useRef<HTMLDivElement>(null)
  const [canStick, setCanStick] = useState(false)

  useEffect(() => {
    const copy = contactCopy.current
    if (!copy) return
    const update = () =>
      setCanStick(
        copy.getBoundingClientRect().height <= window.innerHeight - 140,
      )
    update()
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(copy)
    window.addEventListener('resize', update)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  const focusForm = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    formPanel.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    })
    if (nameInput.current && !nameInput.current.matches(':disabled')) {
      nameInput.current.focus({ preventScroll: true })
    } else {
      formPanel.current?.focus({ preventScroll: true })
    }
  }
  const recover = useAction(checkEnquiry, {
    refresh: false,
    onSuccess: (result) => {
      if ('state' in result && result.state === 'saved') {
        setSavedName(result.name ?? draft.name)
        setStatus('Your enquiry is safely saved.')
      } else if ('state' in result && result.state === 'processing')
        setStatus(
          'Your enquiry is still being checked. Please wait and check again. Do not send another enquiry.',
        )
      else {
        setStatus(
          'No saved enquiry was found for this receipt. Your entries remain here.',
        )
        if (!save.uncertain) setLocked(false)
      }
    },
  })
  const prepare = useAction(prepareEnquiry, {
    refresh: false,
    onSuccess: (result) => {
      if ('ready' in result && result.ready) {
        setPrepared(true)
        setSiteKey(result.siteKey)
        if (result.restored && currentTicket.current)
          recover.run({ data: currentTicket.current })
      }
    },
  })
  const currentTicket = useRef<Ticket | null>(null)
  useEffect(() => {
    // Start after the action hook is ready; a development remount can cancel an
    // earlier mount-effect request and otherwise leave the form disabled.
    if (!prepare.ready || started.current) return
    started.current = true
    let value: Ticket | null = null
    try {
      const stored: unknown = JSON.parse(
        sessionStorage.getItem('ganesh-enquiry-receipt') ?? 'null',
      )
      if (
        stored &&
        typeof stored === 'object' &&
        'id' in stored &&
        'receipt' in stored &&
        typeof stored.id === 'string' &&
        typeof stored.receipt === 'string' &&
        /^[a-f0-9]{64}$/.test(stored.receipt)
      )
        value = { id: stored.id, receipt: stored.receipt }
    } catch {
      /* The form also works without browser receipt storage. */
    }
    if (!value)
      value = {
        id: crypto.randomUUID(),
        receipt:
          crypto.randomUUID().replaceAll('-', '') +
          crypto.randomUUID().replaceAll('-', ''),
      }
    currentTicket.current = value
    setTicket(value)
    try {
      sessionStorage.setItem('ganesh-enquiry-receipt', JSON.stringify(value))
    } catch {
      /* Receipt stays in this page. */
    }
    prepare.run({ data: value })
  }, [prepare.ready])
  const save = useAction(
    async ({ data }: { data: Draft }) => {
      if (!ticket)
        return { error: 'The form is still preparing. Please wait a moment.' }
      const form = new FormData()
      for (const [key, value] of Object.entries(data)) form.set(key, value)
      form.set('id', ticket.id)
      form.set('receipt', ticket.receipt)
      form.set('website', website)
      form.set('captcha', captcha)
      try {
        for (const file of await compressPhotos(files))
          form.append('photos', file)
      } catch {
        return {
          error:
            'We could not prepare a photo. Remove it or choose a JPG or PNG photo, then send again.',
        }
      }
      setLocked(true)
      return submitEnquiry({ data: form })
    },
    {
      refresh: false,
      timeoutMs: 120000,
      validate: ({ data }) => {
        const checked = validateInput(enquiryInput, data)
        if (!checked.ok) return checked
        const problem = photoProblem(files)
        if (problem) return invalidInput(problem, { photos: problem })
        if (fileError) return invalidInput(fileError, { photos: fileError })
        if (siteKey && !captcha)
          return invalidInput('Complete the security check before sending.', {
            captcha: 'Complete the security check.',
          })
        return checked
      },
      onSuccess: (result) => {
        if ('saved' in result && result.saved) {
          setSavedName(result.name)
          track('form_submit', 'design-enquiry')
        }
      },
    },
  )
  const field = (key: keyof Draft, label: string, type = 'text') => (
    <div>
      <label htmlFor={`enquiry-${key}`} className="field-label">
        {label}
        {key === 'name' || key === 'phone' ? ' *' : ''}
      </label>
      <div
        className={
          key === 'phone'
            ? 'flex items-center border border-maroon/20 bg-white/40'
            : ''
        }
      >
        {key === 'phone' && <span className="pl-3 text-sm">+91</span>}
        <input
          ref={key === 'name' ? nameInput : undefined}
          id={`enquiry-${key}`}
          type={type}
          autoComplete={key === 'name' ? 'name' : 'tel-national'}
          inputMode={key === 'phone' ? 'tel' : 'text'}
          className={`field ${key === 'phone' ? '!border-0 !bg-transparent' : ''}`}
          required={key === 'name' || key === 'phone'}
          maxLength={key === 'name' ? 100 : 20}
          value={draft[key]}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
          aria-invalid={!!save.fieldErrors[key]}
          aria-describedby={`enquiry-${key}-error`}
        />
      </div>
      <p id={`enquiry-${key}-error`} className="field-error">
        {save.fieldErrors[key]}
      </p>
    </div>
  )
  return (
    <section id="contact" className="section-space contact-section">
      <div className="page-width grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <div
          ref={contactCopy}
          className={`contact-options ${canStick ? 'can-stick' : ''}`}
        >
          <SectionLabel>Talk to us</SectionLabel>
          <h2 className="section-title mt-5">
            Have a design in mind?
            <br />
            <em>Send it to us.</em>
          </h2>
          <p className="body-copy mt-6">
            A necklace, bangles, a ring, a thali or a gift for a newborn: send
            us a photo of any piece you like, from Instagram, a wedding album or
            your grandmother's jewellery box. We'll tell you how we can make it,
            how long it will take and what it will weigh.
          </p>
          <ol className="contact-methods">
            <li className="contact-method is-form">
              <span className="contact-method-number" aria-hidden="true">
                1
              </span>
              <div>
                <h3>Fill in the form</h3>
                <p>
                  Share the details and a photo. We'll call you back during shop
                  hours.
                </p>
                <a
                  href="#enquiry-form"
                  className="contact-form-link"
                  onClick={focusForm}
                >
                  <span className="form-link-desktop">Fill in the form →</span>
                  <span className="form-link-mobile">
                    ↓ Fill in the form below
                  </span>
                </a>
              </div>
            </li>
            <li className="contact-method">
              <span className="contact-method-number" aria-hidden="true">
                2
              </span>
              <div>
                <h3>WhatsApp us a photo</h3>
                <p>{shop.phone}</p>
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-maroon"
                  onClick={() => track('whatsapp_click', 'contact')}
                >
                  <WhatsAppIcon size={17} /> WhatsApp us
                </a>
              </div>
            </li>
            <li className="contact-method">
              <span className="contact-method-number" aria-hidden="true">
                3
              </span>
              <div>
                <h3>Call the showroom</h3>
                <p className="contact-phone-links">
                  <a
                    href={shop.tel}
                    onClick={() => track('call_click', 'contact')}
                  >
                    {shop.phone}
                  </a>
                  <span aria-hidden="true"> · </span>
                  <a
                    href={shop.secondaryTel}
                    onClick={() => track('call_click', 'contact-secondary')}
                  >
                    {shop.secondaryPhone}
                  </a>
                </p>
                <p>{shop.hours} · Closed Mondays</p>
                <a
                  href={shop.tel}
                  className="btn btn-outline"
                  onClick={() => track('call_click', 'contact')}
                >
                  <Phone size={16} /> Call 84529 56123
                </a>
              </div>
            </li>
          </ol>
          <p className="contact-email">
            Or email <a href={`mailto:${shop.email}`}>{shop.email}</a>
          </p>
        </div>
        <div
          id="enquiry-form"
          ref={formPanel}
          tabIndex={-1}
          className="enquiry-panel min-w-0 border border-gold/35 bg-soft/40 p-6 sm:p-9"
        >
          {savedName ? (
            <div role="status" className="py-10">
              <CheckCheck size={34} strokeWidth={1} className="text-maroon" />
              <h3 className="mt-5 font-serif text-4xl">
                Thank you, {savedName}.
              </h3>
              <p className="body-copy mt-4">
                We've got your enquiry and will be in touch soon. Want a faster
                reply? Send the same photo to us on WhatsApp.
              </p>
              <a
                href={whatsappUrl(afterFormMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-maroon mt-7"
                onClick={() => track('whatsapp_click', 'enquiry-success')}
              >
                <MessageCircle size={17} />
                Send it on WhatsApp too
              </a>
              <p className="mt-4 text-xs">
                WhatsApp opens a chat. Please attach your design photos there
                yourself.
              </p>
              <p className="mt-5 text-xs text-deep/70">
                Your enquiry is securely saved for the showroom team.
              </p>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                setStatus('')
                save.run({ data: draft })
              }}
            >
              <h3 className="font-serif text-3xl">
                A little about your design
              </h3>
              <p className="mt-2 text-xs text-deep/70">
                * Required details. Photos are optional.
              </p>
              <fieldset
                disabled={
                  !save.ready ||
                  !prepared ||
                  save.pending ||
                  save.uncertain ||
                  locked
                }
                className="mt-6 space-y-5"
              >
                {field('name', 'Your name')}
                {field('phone', 'Mobile number', 'tel')}
                <div>
                  <label htmlFor="enquiry-lookingFor" className="field-label">
                    What are you looking for?
                  </label>
                  <select
                    id="enquiry-lookingFor"
                    className="field"
                    value={draft.lookingFor}
                    onChange={(e) =>
                      setDraft({ ...draft, lookingFor: e.target.value })
                    }
                    aria-invalid={!!save.fieldErrors.lookingFor}
                    aria-describedby="enquiry-lookingFor-error"
                  >
                    {lookingForOptions.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                  <p id="enquiry-lookingFor-error" className="field-error">
                    {save.fieldErrors.lookingFor}
                  </p>
                </div>
                <div>
                  <label htmlFor="enquiry-message" className="field-label">
                    Tell us a little more
                  </label>
                  <textarea
                    id="enquiry-message"
                    className="field min-h-28"
                    value={draft.message}
                    maxLength={3000}
                    placeholder="For example: a necklace like this one, around 40 g, for a wedding in March"
                    onChange={(e) =>
                      setDraft({ ...draft, message: e.target.value })
                    }
                    aria-invalid={!!save.fieldErrors.message}
                    aria-describedby="enquiry-message-error"
                  />
                  <p id="enquiry-message-error" className="field-error">
                    {save.fieldErrors.message}
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="enquiry-photos"
                    className="field-label flex items-center gap-2"
                  >
                    <Upload size={14} />
                    Add a photo of the design (optional)
                  </label>
                  <input
                    ref={fileInput}
                    id="enquiry-photos"
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.heic,.heif,image/jpeg,image/png,image/heic,image/heif"
                    className="block w-full min-w-0 text-xs file:mr-3 file:border file:border-maroon/30 file:bg-cream file:px-3 file:py-2 file:text-maroon"
                    onChange={(e) => {
                      const chosen = Array.from(e.target.files ?? [])
                      const problem = photoProblem(chosen)
                      setFileError(problem ?? '')
                      setFiles(problem ? [] : chosen)
                    }}
                    aria-invalid={!!fileError || !!save.fieldErrors.photos}
                    aria-describedby="photo-help photo-error"
                  />
                  <p id="photo-help" className="mt-2 text-xs text-deep/70">
                    Up to 3 photos, 10 MB each. JPG, PNG or HEIC. Readable
                    images are reduced before sending. HEIC files your browser
                    cannot convert are kept as originals; use JPG for the widest
                    compatibility.
                  </p>
                  <p
                    id="photo-error"
                    role={fileError ? 'alert' : undefined}
                    className="field-error"
                  >
                    {fileError || save.fieldErrors.photos}
                  </p>
                  {files.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {files.map((file, index) => (
                        <li
                          key={`${file.name}-${index}`}
                          className="flex min-w-0 items-center justify-between gap-3 text-xs"
                        >
                          <span className="min-w-0 [overflow-wrap:anywhere]">
                            {file.name}
                          </span>
                          <button
                            type="button"
                            className="shrink-0 bg-transparent p-2 text-maroon"
                            aria-label={`Remove photo ${index + 1}`}
                            onClick={() => {
                              setFiles(files.filter((_, i) => i !== index))
                              if (fileInput.current)
                                fileInput.current.value = ''
                            }}
                          >
                            <X size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="enquiry-website">Leave this empty</label>
                  <input
                    id="enquiry-website"
                    autoComplete="off"
                    tabIndex={-1}
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
                {siteKey && <Captcha siteKey={siteKey} onToken={setCaptcha} />}
                <p className="field-error">{save.fieldErrors.captcha}</p>
                <button type="submit" className="btn btn-maroon w-full">
                  {save.pending
                    ? 'Preparing photos & sending…'
                    : 'Send enquiry'}
                </button>
                <p className="text-xs text-deep/70">
                  We'll reply on WhatsApp or call you during shop hours. We
                  never share your number.
                </p>
              </fieldset>
              {!prepared && (
                <div className="mt-4 text-sm" role="status">
                  {prepare.pending
                    ? 'Preparing your secure enquiry…'
                    : 'The secure enquiry form is not ready yet.'}
                </div>
              )}
              {prepare.error && (
                <p role="alert" className="alert mt-4">
                  {prepare.error}
                </p>
              )}
              {!prepared && !prepare.uncertain && ticket && (
                <button
                  type="button"
                  className="mt-3 text-sm text-maroon underline"
                  disabled={prepare.pending}
                  onClick={() => prepare.run({ data: ticket })}
                >
                  {prepare.pending ? 'Preparing…' : 'Prepare enquiry form'}
                </button>
              )}
              {save.error && (
                <p role="alert" className="alert mt-4">
                  {save.error}
                </p>
              )}
              {(save.error || save.uncertain || locked) && ticket && (
                <div className="mt-5 border-t border-gold/30 pt-4">
                  <p className="text-xs">
                    A connection interruption can happen after a save. Check
                    this enquiry before trying again.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline mt-3"
                    disabled={recover.pending}
                    onClick={() => recover.run({ data: ticket })}
                  >
                    {recover.pending
                      ? 'Checking saved enquiry…'
                      : 'Check saved enquiry'}
                  </button>
                  {status && (
                    <p className="mt-3 text-sm" role="status">
                      {status}
                    </p>
                  )}
                  {recover.error && (
                    <p role="alert" className="field-error">
                      {recover.error}
                    </p>
                  )}
                  {save.uncertain && (
                    <p className="mt-3 text-xs">
                      Sending stays paused on this page. Keep checking this
                      receipt, or contact us with your details.
                    </p>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
