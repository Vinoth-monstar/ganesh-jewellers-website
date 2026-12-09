import { useEffect, useState } from 'react'
import { isReopeningPeriod } from '@/content/site'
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
    showReopening: isReopeningPeriod(),
  }),
  component: Home,
})
function Home() {
  const data = Route.useLoaderData()
  const [showReopening, setShowReopening] = useState(data.showReopening)
  useEffect(() => {
    const update = () => setShowReopening(isReopeningPeriod())
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <>
      <Header showReopening={showReopening} />
      <main id="main-content">
        <Hero />
        <Heritage />
        <Showroom showReopening={showReopening} />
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
