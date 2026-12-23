import { sanityImageUrl } from './sanity'

export interface ReviewItem {
  id: string
  author: string
  text: string
  rating: number
  avatar?: string
  source: string
  date?: string
  authorUrl?: string
}

export interface GoogleReviewsSummary {
  reviews: ReviewItem[]
  averageRating: number
  totalCount: number
  isLiveGoogle: boolean
  googleMapsReviewUrl: string
}

const DEFAULT_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=India+Palace+Restaurant+242+E+Geneva+Rd+Wheaton+IL+60187'
const PLACE_TEXT_QUERY = 'India Palace Restaurant, 242 E Geneva Rd, Wheaton, IL 60187'

function cleanText(text: string): string {
  return (text || '')
    .replace(/[\u2014\u2013]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function fetchLiveGoogleReviews(sanityReviews: any[] = []): Promise<GoogleReviewsSummary> {
  const apiKey = import.meta.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_PLACES_API_KEY
  const placeId = import.meta.env.GOOGLE_PLACE_ID || process.env.GOOGLE_PLACE_ID

  const fallbackReviews: ReviewItem[] = (sanityReviews || []).map((r: any, idx: number) => ({
    id: r._id || `review-${idx}`,
    author: r.author || 'Verified Guest',
    text: cleanText(r.text || ''),
    rating: Number(r.rating) || 5,
    avatar: r.avatar ? sanityImageUrl(r.avatar, 96, 96) : undefined,
    source: r.source || 'Google Review',
    date: r.date || 'India Palace, Wheaton',
  }))

  if (!apiKey) {
    return {
      reviews: fallbackReviews,
      averageRating: 4.9,
      totalCount: Math.max(fallbackReviews.length, 250),
      isLiveGoogle: false,
      googleMapsReviewUrl: DEFAULT_MAPS_URL,
    }
  }

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)

    let placeData: any = null

    if (placeId) {
      const res = await fetch(
        `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
        {
          signal: controller.signal,
          headers: {
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews',
          },
        }
      )
      if (res.ok) placeData = await res.json()
    } else {
      // Auto-resolve India Palace Restaurant Wheaton with zero Place ID configuration required
      const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.rating,places.userRatingCount,places.googleMapsUri,places.reviews',
        },
        body: JSON.stringify({ textQuery: PLACE_TEXT_QUERY, maxResultCount: 1 }),
      })
      if (res.ok) {
        const json = await res.json()
        placeData = json?.places?.[0] || null
      }
    }

    clearTimeout(timer)

    const liveReviews: ReviewItem[] = Array.isArray(placeData?.reviews)
      ? placeData.reviews
          .filter((rev: any) => rev?.text?.text && (rev.rating || 5) >= 4)
          .map((rev: any, idx: number) => ({
            id: `google-live-${idx}`,
            author: rev.authorAttribution?.displayName || 'Google Reviewer',
            text: cleanText(rev.text.text),
            rating: Number(rev.rating) || 5,
            avatar: rev.authorAttribution?.photoUri || undefined,
            source: 'Verified Google Review',
            date: rev.relativePublishTimeDescription || 'Recent',
            authorUrl: rev.authorAttribution?.uri || undefined,
          }))
      : []

    if (liveReviews.length > 0) {
      return {
        reviews: [...liveReviews, ...fallbackReviews.slice(0, 6)],
        averageRating: Number(placeData.rating) || 4.9,
        totalCount: Number(placeData.userRatingCount) || liveReviews.length,
        isLiveGoogle: true,
        googleMapsReviewUrl: placeData.googleMapsUri || DEFAULT_MAPS_URL,
      }
    }
  } catch {
    // Graceful fallback to Sanity reviews
  }

  return {
    reviews: fallbackReviews,
    averageRating: 4.9,
    totalCount: Math.max(fallbackReviews.length, 250),
    isLiveGoogle: false,
    googleMapsReviewUrl: DEFAULT_MAPS_URL,
  }
}
