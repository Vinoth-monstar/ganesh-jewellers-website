import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { clearManualRates, getManualRates, saveRates } from '@/server/rates'
import { useAction } from '@/lib/actions'
import { ratesInput, formatRate, istTime } from '@/lib/inputs'
import { validateInput } from '@/lib/monstarx/validation'
import { siteFeatures } from '@/content/features'

export const Route = createFileRoute('/admin/rates')({
  loader: () => getManualRates(),
  component: RateEditor,
})
function RateEditor() {
  const { saved, configured, calendarCurrent, calendarValidThrough } =
    Route.useLoaderData()
  const [draft, setDraft] = useState({
    gold22: saved ? (saved.gold22 / 100).toFixed(2) : '',
    gold24: saved ? (saved.gold24 / 100).toFixed(2) : '',
    silver: saved ? (saved.silver / 100).toFixed(2) : '',
  })
  const [notice, setNotice] = useState('')
  const [recovered, setRecovered] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const save = useAction(
    async ({
      data,
    }: {
      data: { gold22: string; gold24: string; silver: string }
    }) => saveRates({ data }),
    {
      validate: ({ data }) => validateInput(ratesInput, data),
      onSuccess: () =>
        setNotice(
          siteFeatures.showRates
            ? 'The shop rates have been saved and are now shown on the website.'
            : 'The shop rates have been saved. Public rates remain temporarily hidden.',
        ),
    },
  )
  const clear = useAction(clearManualRates, {
    onSuccess: () => {
      setConfirmClear(false)
      setNotice(
        siteFeatures.showRates
          ? 'Shop rates have been removed. Visitors will see available GoldAPI market rates instead.'
          : 'Shop rates have been removed. Public rates remain temporarily hidden.',
      )
    },
  })
  const check = useAction(getManualRates, {
    refresh: false,
    onSuccess: ({ saved: result }) =>
      setRecovered(
        result
          ? `Saved shop rates: 22K ${formatRate(result.gold22)}, 24K ${formatRate(result.gold24)}, silver ${formatRate(result.silver)}. Last updated ${istTime(result.updatedAt)} IST.`
          : siteFeatures.showRates
            ? 'No shop rates are saved. Available market rates will be shown instead.'
            : 'No shop rates are saved. Public rates remain temporarily hidden.',
      ),
  })
  const uncertain = save.uncertain || clear.uncertain
  return (
    <div className="max-w-3xl">
      <p className="eyebrow">Manual rates · INR per gram</p>
      <h1 className="mt-3 font-serif text-5xl">Today's shop rates</h1>
      {!siteFeatures.showRates && (
        <p role="status" className="alert mt-5">
          Public rates are temporarily hidden and provider requests are paused.
          You can still prepare and save shop rates here for when the section
          returns.
        </p>
      )}
      <p className="body-copy mt-4">
        Shop-approved rates take precedence until an administrator removes or
        updates them. When no shop rates are saved, the website shows available
        GoldAPI international market rates, labelled as indicative, not showroom
        prices.
      </p>
      <div className="alert mt-5">
        {saved
          ? `Shop rates last updated ${istTime(saved.updatedAt)} IST. Confirm these are still today's shop rates before quoting.`
          : 'No shop rates are saved. Available market rates will be shown, or the updating message if none are available.'}
      </div>
      {!configured && (
        <p className="alert mt-5">
          GoldAPI is not connected in this environment yet. Add GOLDAPI_API_KEY
          in Manage → Backend → Secrets. Shop rates can still be entered below.
        </p>
      )}
      {!calendarCurrent && (
        <p role="alert" className="alert mt-5">
          Automatic rate updates are paused because the verified India market
          calendar ends on {calendarValidThrough}. Add the published MCX holiday
          calendar for this year in src/content/market-calendar.ts. Manual shop
          rates remain available.
        </p>
      )}
      <form
        noValidate
        className="admin-card mt-6"
        onSubmit={(e) => {
          e.preventDefault()
          setNotice('')
          save.run({ data: draft })
        }}
      >
        <fieldset
          disabled={!save.ready || save.pending || clear.pending || uncertain}
          className="space-y-5"
        >
          {(
            [
              { key: 'gold22', label: 'Gold 22K (916)' },
              { key: 'gold24', label: 'Gold 24K' },
              { key: 'silver', label: 'Silver' },
            ] as const
          ).map(({ key, label }) => (
            <div key={key}>
              <label htmlFor={key} className="field-label">
                {label} · ₹ per gram
              </label>
              <input
                id={key}
                className="field"
                inputMode="decimal"
                required
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                aria-invalid={!!save.fieldErrors[key]}
                aria-describedby={`${key}-error`}
              />
              <p id={`${key}-error`} className="field-error">
                {save.fieldErrors[key]}
              </p>
            </div>
          ))}
          <button className="btn btn-maroon" type="submit">
            {save.pending ? 'Saving rates…' : 'Publish shop rates'}
          </button>
        </fieldset>
        {save.error && (
          <p role="alert" className="alert mt-5">
            {save.error}
          </p>
        )}
        {notice && (
          <p role="status" className="alert mt-5">
            {notice}
          </p>
        )}
      </form>
      {saved && (
        <div className="admin-card mt-5">
          <h2 className="font-serif text-2xl">Use market rates instead</h2>
          <p className="mt-3 text-sm">
            Remove the saved shop rates to show available indicative market
            rates. If the feed is unavailable, visitors will see the latest
            available market rates or the updating message.
          </p>
          {!confirmClear ? (
            <button
              className="btn btn-outline mt-4"
              type="button"
              disabled={
                uncertain || save.pending || clear.pending || !clear.ready
              }
              onClick={() => setConfirmClear(true)}
            >
              Remove shop rates
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                className="btn btn-maroon"
                type="button"
                disabled={uncertain || clear.pending || save.pending}
                onClick={() => {
                  setNotice('')
                  clear.run({ data: { updatedAt: saved.updatedAt } })
                }}
              >
                {clear.pending ? 'Removing shop rates…' : 'Confirm removal'}
              </button>
              <button
                className="btn btn-outline"
                type="button"
                disabled={clear.pending || uncertain}
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
            </div>
          )}
          {clear.error && (
            <p role="alert" className="alert mt-4">
              {clear.error}
            </p>
          )}
        </div>
      )}
      {(save.error || clear.error || uncertain) && (
        <div className="admin-card mt-5">
          <p className="text-sm">
            Check the saved rates before submitting again. A connection
            interruption can happen after a change.
          </p>
          <button
            className="btn btn-outline mt-4"
            onClick={() => check.run()}
            disabled={check.pending}
          >
            {check.pending ? 'Checking saved rates…' : 'Check saved rates'}
          </button>
          {recovered && (
            <p role="status" className="mt-4 text-sm">
              {recovered}
            </p>
          )}
          {check.error && <p role="alert">{check.error}</p>}
          {uncertain && (
            <p className="mt-3 text-sm">
              This editor remains read-only after a delayed response. Confirm
              the saved values here and with the shop before opening a new
              editor.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
