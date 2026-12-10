// MonstarX's GitHub sync imports text, but skips binary image files. Serve the
// artwork from the public repository at the commit that contains these files.
// When replacing artwork, commit the images first, then update this revision.
const imageRevision = '1cc4e4ee5f80b5af79d374baa16f8981cd6871dc'
const imageRoot = `https://raw.githubusercontent.com/Vinoth-monstar/ganesh-jewellers-website/${imageRevision}/public/images`

export const siteImages = {
  hero1600: `${imageRoot}/temple-jewellery-hero-1600.webp`,
  hero960: `${imageRoot}/temple-jewellery-hero-960.webp`,
  customerGenerations: `${imageRoot}/customer-generations.webp`,
  footerTemple: `${imageRoot}/footer-gopuram-gold-line.png`,
}

export function heritageImageUrl(id: string) {
  return `${imageRoot}/heritage/${id}.webp`
}
