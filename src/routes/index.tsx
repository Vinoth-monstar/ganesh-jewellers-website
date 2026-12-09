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

export const Route = createFileRoute('/')({ loader: () => getRates(), component: Home })
function Home() {
  const rates = Route.useLoaderData()
  return <><Header/><main id="main-content"><Hero/><Heritage/><Showroom/><Offerings/><Rates rates={rates}/><Contact/><Visit/><Reviews/></main><Footer/></>
}
