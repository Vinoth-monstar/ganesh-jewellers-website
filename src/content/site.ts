export const shop = {
  name: 'Ganesh Jewellers',
  phone: '+91 84529 56123',
  tel: 'tel:+918452956123',
  whatsapp: '918452956123',
  address: 'Shop No. 10, A Wing, Dhuri Tower, Muslim Nagar, Kamala Nehru Nagar, Rajiv Gandhi Nagar, Dharavi, Mumbai 400017',
  landmark: 'Opposite Kamaraj School on 90 Feet Road.',
  hours: 'Tuesday to Sunday, 9:30 am to 9:30 pm',
  instagram: 'https://www.instagram.com/gbvjewels/',
  // Replace only when Being Social supplies the exact approved listing URLs.
  businessProfile: '',
  facebook: '',
  approvedTamil: null as null | { name: string; slogan: string },
}
export const mainMessage = "Hi Ganesh Jewellers, I saw your website and I'd like to know more."
export const designMessage = "Hi Ganesh Jewellers, I'd like to ask about a design."
export const afterFormMessage = 'Hi Ganesh Jewellers, I just sent an enquiry on your website. Here is the design photo.'
export const whatsappUrl = (message = mainMessage) => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Ganesh Jewellers, ${shop.address}`)}`
export const navLinks = [
  { id: 'our-story', label: 'Our story' }, { id: 'showroom', label: 'Showroom' },
  { id: 'offerings', label: 'What we offer' }, { id: 'rates', label: "Today's rate" },
  { id: 'contact', label: 'Contact' }, { id: 'visit', label: 'Visit us' },
]
export const pictures = {
  temple: 'https://files.monstarx.app/8k2t4pq2qy/public/images/temple-necklace-hero.webp',
  wedding: 'https://files.monstarx.app/8k2t4pq2qy/public/images/wedding-thali-hero.webp',
  bridal: 'https://files.monstarx.app/8k2t4pq2qy/public/images/bridal-gold-hero.webp',
  custom: 'https://files.monstarx.app/8k2t4pq2qy/public/images/custom-gold-design.webp',
  earrings: 'https://files.monstarx.app/8k2t4pq2qy/public/images/daily-gold-earrings.webp',
  bangles: 'https://files.monstarx.app/8k2t4pq2qy/public/images/hallmarked-gold-bangles.webp',
  silver: 'https://files.monstarx.app/8k2t4pq2qy/public/images/south-indian-silver.webp',
  familyPieces: 'https://files.monstarx.app/8k2t4pq2qy/public/images/gents-kids-gold.webp',
}
export const offers = [
  { title: 'Custom and CAD designs', text: 'Bring a photo, a sketch or just an idea. We design it with you on CAD and make it in our own workshop, with genuine making charges.', image: pictures.custom, alt: 'Intricate gold pendant beside a jewellery design sketch' },
  { title: 'Ready stock', text: 'Designs ready to take home the same day, from light daily wear to full wedding sets.', image: pictures.earrings, alt: 'Gold jhumka earrings on warm cream silk' },
  { title: '916 hallmarked gold', text: 'Every gold piece is 916, BIS hallmarked with HUID, so you can check its purity yourself.', image: pictures.bangles, alt: 'Engraved traditional gold bangles on a maroon bolster' },
  { title: 'South Indian silver', text: 'Silver jewellery and articles in traditional South Indian designs.', image: pictures.silver, alt: 'Traditional silver anklets and engraved silver bowl' },
  { title: 'Wedding jewellery', text: 'Thali, marriage sets, antique necklaces and bangles for the bride and the family.', image: pictures.wedding, alt: 'A traditional wedding thali and gold bangles' },
  { title: 'Gents and kids', text: 'Rings and bracelets for men, and light, comfortable pieces for children.', image: pictures.familyPieces, alt: "A gold men's ring and delicate children's bracelets" },
]
export const services = [
  { title: 'Old gold exchange and buyback', text: "Exchange or sell your old gold at the day's rate, based on purity. Gold bought from Ganesh Jewellers is taken back by weight, with no purity check." },
  { title: 'Gold savings', text: 'Book gold month by month with part payments, and buy gold coins as an investment. Ask us how it works.' },
  { title: 'Polish and repair', text: 'We clean, polish and repair your jewellery so it looks new again (paid service).' },
]
export const lookingForOptions = ['Wedding or thali', 'Custom design', 'Ready stock', 'Old gold exchange', 'Gold savings', 'Polish or repair', 'Something else'] as const
export const familyMembers = [
  { id: 'second', name: 'Second-generation family member', role: 'Role awaiting family approval', quote: 'Personal statement to be supplied by the family.', x: 36, y: 45 },
  { id: 'ganesh', name: 'Ganesh Acharya', role: 'Role awaiting family approval', quote: 'Personal statement to be supplied by Ganesh.', x: 65, y: 45 },
]
export type Review = { id: string; name: string; context: string; quote: string; photo?: string; video?: { type: 'youtube' | 'file'; url: string; poster?: string } }
export const reviewContent: { published: boolean; reviews: Review[] } = { published: false, reviews: [] }
