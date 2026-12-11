import assert from 'node:assert/strict'
import test from 'node:test'
import { businessSchema } from '../src/lib/business-schema'

test('owner business identity gains complete jewellery-store facts without duplicating entities', () => {
  const owner = { '@context': 'https://schema.org', '@type': 'Store', name: 'Ganesh Jewellers', url: 'https://ganeshjewellers.com', logo: 'https://example.com/logo.png', sameAs: ['https://www.instagram.com/gbvjewels/'] }
  const result = businessSchema(owner, owner.url, 'https://example.com/og.png')
  assert.equal(result['@type'], 'JewelryStore')
  assert.equal(result['@id'], 'https://ganeshjewellers.com/#jeweller')
  assert.equal(result.logo, owner.logo)
  assert.deepEqual(result.sameAs, owner.sameAs)
  assert.deepEqual(result.address, { '@type': 'PostalAddress', streetAddress: 'Shop No. 10 & 11, A Wing, Dhuri Tower, Muslim Nagar, Kamala Nehru Nagar, Rajiv Gandhi Nagar, Dharavi', addressLocality: 'Mumbai', addressRegion: 'Maharashtra', postalCode: '400017', addressCountry: 'IN' })
  const hours = result.openingHoursSpecification as Array<{dayOfWeek: string[]; opens: string; closes: string}>
  assert.equal(hours[0].dayOfWeek.includes('Monday'), false)
  assert.equal(hours[0].opens, '10:30')
  assert.equal(hours[0].closes, '21:00')
  assert.equal('aggregateRating' in result, false)
  assert.equal('offers' in result, false)
})

test('website and FAQ entities pass through unchanged', () => {
  for (const type of ['WebSite', 'FAQPage']) {
    const entity = { '@type': type, name: 'Original' }
    assert.equal(businessSchema(entity, 'https://ganeshjewellers.com', null), entity)
  }
})
