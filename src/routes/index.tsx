import { useEffect, useState } from 'react'
import { isOpeningPeriod } from '@/content/site'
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
import { Footer } from '@/components/Footer'
import { getRates } from '@/server/rates'

export const Route = createFileRoute('/')({
  loader: async () => ({
    rates: await getRates(),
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
      <Header showOpening={showOpening} />
      <main id="main-content">
        <Hero />
        <Heritage />
        <Showroom showOpening={showOpening} />
        <Offerings />
        <Rates rates={data.rates} />
        <Contact />
        <Visit />
        <Reviews />
      </main>
      <Footer />
    </>
  )
}
