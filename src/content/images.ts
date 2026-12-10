// MonstarX's GitHub sync imports text, but skips binary image files. Serve the
// artwork from the public repository at the commit that contains these files.
// When replacing artwork, commit the images first, then update this revision.
const imageRevision = '7948cf09c87c38807a3709c70ac61379466fdcd8'
const imageRoot = `https://raw.githubusercontent.com/Vinoth-monstar/ganesh-jewellers-website/${imageRevision}/public/images`

export const siteImages = {
  hero1600: `${imageRoot}/temple-jewellery-hero-1600.webp`,
  hero960: `${imageRoot}/temple-jewellery-hero-960.webp`,
  customerGenerations: `${imageRoot}/customer-generations.webp`,
}

export function heritageImageUrl(id: string) {
  return `${imageRoot}/heritage/${id}.webp`
}
