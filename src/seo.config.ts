// Search and AI-answer-engine settings for this app, written by MonstarX's SEO/GEO settings.
//
// Change them in Preview → SEO/GEO or through the authorized builder SEO tools, not here: every save replaces this file. The managed helper
// src/lib/monstarx/seo.ts turns them into the <head> of every page, /robots.txt, /sitemap.xml and /llms.txt.

import type { SeoConfig } from '@/lib/monstarx/seo'

export const seo: SeoConfig = {
  "siteUrl": "",
  "siteName": "Ganesh Jewellers Website",
  "defaultTitle": "Ganesh Jewellers – South Indian family jeweller in Dharavi, Mumbai",
  "titleTemplate": "%s",
  "defaultDescription": "Your South Indian family jeweller in Dharavi since 1953. Explore 916 hallmarked gold, wedding jewellery and custom designs on 90 Feet Road, Mumbai.",
  "keywords": [],
  "locale": "en",
  "themeColor": "",
  "image": "/api/share-card.png",
  "imageAlt": "Ganesh Jewellers — South Indian family jeweller, Dharavi, Mumbai, since 1953. Maroon and cream heritage card.",
  "twitterSite": "",
  "twitterCard": "summary_large_image",
  "indexable": false,
  "robots": {
    "mode": "allow",
    "disallow": [
      "/admin",
      "/login"
    ],
    "aiCrawlers": "allow",
    "custom": ""
  },
  "sitemap": {
    "enabled": true,
    "exclude": [
      "/admin",
      "/admin/rates",
      "/admin/enquiries",
      "/login"
    ],
    "extra": []
  },
  "llms": {
    "enabled": true,
    "summary": "",
    "notes": ""
  },
  "organization": {
    "name": "Ganesh Jewellers Website",
    "type": "Organization",
    "logo": null,
    "sameAs": [],
    "email": "",
    "phone": "",
    "address": ""
  },
  "verification": {
    "google": "",
    "bing": "",
    "yandex": "",
    "pinterest": ""
  },
  "faq": [],
  "pages": [
    {
      "path": "/",
      "title": "Ganesh Jewellers – South Indian family jeweller in Dharavi, Mumbai",
      "description": "Your South Indian family jeweller in Dharavi since 1953. Explore 916 hallmarked gold, wedding jewellery and custom designs on 90 Feet Road, Mumbai.",
      "summary": "Ganesh Jewellers is a third-generation South Indian family jeweller in Dharavi, Mumbai, established in 1953. Visit Shop No. 10, A Wing, Dhuri Tower, opposite Kamaraj School on 90 Feet Road. Open Tuesday to Sunday, 9:30 am to 9:30 pm; closed Mondays. Call or WhatsApp +91 84529 56123. Gold and silver rates are supplied manually by the shop, per gram in INR. This website accepts secure design enquiries; it is not an online shop."
    },
    {
      "path": "/admin",
      "title": "Showroom desk – Ganesh Jewellers",
      "description": "Authorised staff access for Ganesh Jewellers.",
      "noindex": true
    },
    {
      "path": "/admin/enquiries",
      "title": "Private enquiry inbox – Ganesh Jewellers",
      "description": "Authorised staff access for Ganesh Jewellers.",
      "noindex": true
    },
    {
      "path": "/admin/rates",
      "title": "Shop rate editor – Ganesh Jewellers",
      "description": "Authorised staff access for Ganesh Jewellers.",
      "noindex": true
    },
    {
      "path": "/llms.txt"
    },
    {
      "path": "/login",
      "title": "Showroom desk sign-in – Ganesh Jewellers",
      "description": "Authorised staff sign-in for Ganesh Jewellers.",
      "noindex": true
    },
    {
      "path": "/robots.txt"
    },
    {
      "path": "/sitemap.xml"
    }
  ],
  "paths": [
    "/",
    "/admin",
    "/admin/enquiries",
    "/admin/rates",
    "/llms.txt",
    "/login",
    "/robots.txt",
    "/sitemap.xml"
  ],
  "privatePaths": [
    "/admin",
    "/admin/enquiries",
    "/admin/rates"
  ]
}

export default seo
