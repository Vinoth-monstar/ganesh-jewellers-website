import { useEffect, useState } from 'react'
import { isOpeningPeriod } from '@/content/site'
import { siteFeatures } from '@/content/features'
import { createFileRoute } from '@tanstack/react-router'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { Heritage } from '@/components/Heritage'
import { Showroom } from '@/components/Showroom'
import { Offerings } from '@/components/Offerings'
import { Rates } from '@/components/Rates'
import { Contact } from '@/components/Contact'
import { Visit } from '@/components/Visit'
import { Reviews } from '@/components/Reviews'
import { Faq } from '@/components/Faq'
import { Footer } from '@/components/Footer'
import { getRates } from '@/server/rates'

export const Route = createFileRoute('/')({
  loader: async () => ({
    rates: siteFeatures.showRates ? await getRates() : null,
    showOpening: isOpeningPeriod(),
  }),
  component: Home,
})
function Home() {
  const data = Route.useLoaderData()
  const [showOpening, setShowOpening] = useState(data.showOpening)
  useEffect(() => {
    const update = () => setShowOpening(isOpeningPeriod())
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <>
      {!siteFeatures.showRates && (
        <span id="rates" className="legacy-rates-anchor" aria-hidden="true" />
      )}
      <Header showOpening={showOpening} />
      <main id="main-content">
        <Hero />
        <Heritage />
        <Showroom showOpening={showOpening} />
        <Offerings />
        {siteFeatures.showRates && <Rates rates={data.rates} />}
        <Contact />
        <Visit />
        <Reviews />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
