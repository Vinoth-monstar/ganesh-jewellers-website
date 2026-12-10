import { siteFeatures } from './features'

export const shop = {
  name: 'Ganesh Jewellers',
  phone: '+91 84529 56123',
  tel: 'tel:+918452956123',
  secondaryPhone: '+91 84549 79549',
  secondaryTel: 'tel:+918454979549',
  email: 'contact@ganeshjewellers.com',
  whatsapp: '918452956123',
  address:
    'Shop No. 10 & 11, A Wing, Dhuri Tower, Muslim Nagar, Kamala Nehru Nagar, Rajiv Gandhi Nagar, Dharavi, Mumbai 400017',
  landmark: 'Opposite Kamaraj School, 90 Feet Road.',
  hours: 'Tuesday to Sunday, 10:30 am to 9 pm',
  instagram: 'https://www.instagram.com/gbvjewels/',
  businessProfile: 'https://www.google.com/maps?cid=17033829129608160328',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3643.838134686995!2d72.8557019!3d19.040870599999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c8d4400333f5%3A0xec64515822fee448!2sGanesh%20Jewellers!5e1!3m2!1sen!2sin!4v1796836118791!5m2!1sen!2sin',
  latitude: 19.0408706,
  longitude: 72.8557019,
  facebook: '',
  approvedTamil: null as null | { name: string; slogan: string },
}
export const openingDate = 'Sunday 13 December 2026'
export const openingNoticeEndsAt = '2026-12-14T00:00:00+05:30'
export const isOpeningPeriod = (now = Date.now()) =>
  now < new Date(openingNoticeEndsAt).getTime()
export const mainMessage =
  "Hi Ganesh Jewellers, I saw your website and I'd like to know more."
export const designMessage =
  "Hi Ganesh Jewellers, I'd like to ask about a design."
export const golden9Message =
  'Hi Ganesh Jewellers, please tell me when the Golden 9 savings plan opens.'
export const afterFormMessage =
  'Hi Ganesh Jewellers, I just sent an enquiry on your website. Here is the design photo.'
export const whatsappUrl = (message = mainMessage) =>
  `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${shop.latitude},${shop.longitude}`)}`
export const navLinks = [
  { id: 'our-story', label: 'Our story' },
  { id: 'showroom', label: 'Showroom' },
  { id: 'offerings', label: 'What we offer' },
  { id: 'rates', label: "Today's rate" },
  { id: 'contact', label: 'Contact' },
  { id: 'visit', label: 'Visit us' },
].filter((link) => siteFeatures.showRates || link.id !== 'rates')
export const storyParagraphs = [
  'Our story starts with A. Balasubramanian Achary. He came from a family of goldsmiths in Tamil Nadu, the Ashari community, and around 1953 he came to Mumbai to make a living. He brought his toolbox and not much else.',
  'He set up as an independent karigar at a Ganesh temple in Dharavi, making jewellery for the families who came to him there. Because it all began at the temple, he called the business Ganesh Jewellers.',
  'His son, Senthilvel Achary, joined him at 16. Father and son worked side by side, and the workshop grew to 15–20 karigars and thousands of regular customers. People kept coming back because the gold was right, the piece was made the way they asked for it, and they were treated like family.',
  'We never advertised. More than 1 lakh customers have found us the way most people in Dharavi find anything worth trusting: a mother told her daughter, a neighbour told a neighbour. Relatives in Tamil Nadu and abroad still order through their family here.',
  'Today Senthilvel Achary and his three sons run the showroom on 90 Feet Road. Our pieces carry the GBV trademark, and customers look for it. We make only 916 gold, and every piece is BIS hallmarked and sealed with HUID at a government-authorised centre before it reaches you.',
]
export const milestones = [
  {
    id: 'temple-workshop',
    marker: '1953',
    title: 'A toolbox and a temple',
    text: 'A. Balasubramanian Achary comes to Mumbai from Tamil Nadu and starts work as a karigar at a Ganesh temple in Dharavi.',
  },
  {
    marker: 'The name',
    id: 'name',
    title: 'Ganesh Jewellers',
    text: 'The business takes its name from the temple where it began.',
  },
  {
    marker: 'Second generation',
    id: 'father-and-son',
    title: 'Father and son',
    text: 'Senthilvel Achary joins his father at the bench at 16.',
  },
  {
    marker: 'The workshop grows',
    id: 'growing-workshop',
    title: '15–20 karigars',
    text: 'The family workshop grows to 15–20 karigars and thousands of regular customers.',
  },
  {
    marker: 'Third generation',
    id: 'trademark',
    title: 'The GBV trademark',
    text: 'David, Ganesh and Balasubramaniam Achary join the business. Customers come to know our work by the GBV trademark.',
  },
  {
    marker: '2026',
    id: 'new-showroom',
    title: 'A new showroom',
    text: 'Our renovated showroom opens on 90 Feet Road.',
  },
]
export const familyMembers = [
  {
    id: 'senthilvel',
    initial: 'S',
    name: 'Senthilvel Achary',
    role: 'Director',
    quote: 'Second generation. Joined his father at 16.',
    x: 25,
    y: 45,
  },
  {
    id: 'david',
    initial: 'D',
    name: 'David Achary',
    role: 'Managing Director',
    quote: 'Third generation',
    x: 42,
    y: 45,
  },
  {
    id: 'ganesh',
    initial: 'G',
    name: 'Ganesh Achary',
    role: 'Managing Director',
    quote: 'Third generation',
    x: 60,
    y: 45,
  },
  {
    id: 'balasubramaniam',
    initial: 'B',
    name: 'Balasubramaniam Achary',
    role: 'Managing Director',
    quote: 'Third generation',
    x: 78,
    y: 45,
  },
]
// Supply an approved group photograph to restore the retained family hotspots.
export const familyPhoto: { enabled: boolean; src: string; alt: string } = {
  enabled: false,
  src: '',
  alt: 'The Achary family',
}
export const familyMessage = [
  'We come from a goldsmith family in Tamil Nadu, and this skill has been in our hands for generations. It took us from one workbench in a Dharavi temple to a shop people know by its GBV trademark.',
  'People trust us because we give them the right quality, make each piece the way they want it, and understand what that jewellery means to their family. We are their family jeweller, not just another shop.',
  'We make only 916 gold. Every piece is BIS hallmarked and sealed with HUID at a government-authorised centre before we hand it over.',
  'If this is your first visit, welcome. Here, tradition, trust and your happiness come first.',
]
export const offers = [
  {
    title: 'Custom and CAD designs',
    text: 'Bring a photo, a sketch or just an idea. We design it with you on CAD and make it in our own workshop, with genuine making charges.',
    icon: 'pencil',
  },
  {
    title: 'Ready stock',
    text: 'Designs ready to take home the same day, from light daily wear to full wedding sets.',
    icon: 'bangle',
  },
  {
    title: '916 hallmarked gold',
    text: 'We make only 916 gold. Every piece is BIS hallmarked and sealed with HUID at a government-authorised centre before delivery, so you can check its purity yourself.',
    icon: 'shield',
  },
  {
    title: 'South Indian silver',
    text: 'Silver jewellery and articles in traditional South Indian designs.',
    icon: 'anklet',
  },
  {
    title: 'Wedding jewellery',
    text: 'Thali, marriage sets, antique necklaces and bangles for the bride and the family.',
    icon: 'thali',
  },
  {
    title: 'Gents and kids',
    text: 'Rings and bracelets for men, and light, comfortable pieces for children.',
    icon: 'ring',
  },
] as const
export const services = [
  {
    title: 'Old gold exchange and buyback',
    text: "Exchange or sell your old gold at the day's rate, based on purity. Gold bought from Ganesh Jewellers is taken back by weight, with no purity check.",
  },
  {
    title: 'Gold coins',
    text: 'Gold coins from 1 g to 10 g, to gift or to keep as savings.',
  },
  {
    title: 'Polish and repair',
    text: 'We clean, polish and repair your jewellery so it looks new again (paid service).',
  },
]
export const lookingForOptions = [
  'Wedding or thali',
  'Custom design',
  'Ready stock',
  'Old gold exchange',
  'Gold coins',
  'Golden 9 savings plan',
  'Polish or repair',
  'Something else',
] as const
export type Review = {
  id: string
  name: string
  context: string
  quote: string
  photo?: string
  video?: { type: 'youtube' | 'file'; url: string; poster?: string }
}
export const reviewContent: { published: boolean; reviews: Review[] } = {
  published: false,
  reviews: [],
}
