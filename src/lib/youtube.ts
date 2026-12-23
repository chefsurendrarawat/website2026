export const CHEF_YOUTUBE_CHANNEL_ID = 'UCPcxium0v0e8IhT6132V5Yg'
export const CHEF_YOUTUBE_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHEF_YOUTUBE_CHANNEL_ID}`

export interface VideoItem {
  _id: string
  title: string
  youtubeUrl: string
  channel?: string
  date?: string
  description?: string
  featured?: boolean
  isLiveFeed?: boolean
}

export function getYouTubeId(url: string): string | null {
  const match = url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/))([a-zA-Z0-9_-]{11})/)
  return match ? match[1] : null
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[\u2014\u2013]/g, ' · ')
    .replace(/\s+/g, ' ')
    .trim()
}

let cachedRssPromise: Promise<VideoItem[]> | null = null

export async function fetchLatestYouTubeVideos(limit = 15): Promise<VideoItem[]> {
  if (!cachedRssPromise) {
    cachedRssPromise = (async () => {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const controller = new AbortController()
          const timer = setTimeout(() => controller.abort(), 5000)
          const res = await fetch(CHEF_YOUTUBE_RSS_URL, {
            signal: controller.signal,
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; ChefSurendraRawatSite/1.0; +https://chefsurendrarawat.com)',
              Accept: 'application/atom+xml, application/xml, text/xml;q=0.9',
            },
          })
          clearTimeout(timer)
          if (!res.ok) {
            if (attempt === 0) {
              await new Promise((r) => setTimeout(r, 600))
              continue
            }
            return []
          }

          const xml = await res.text()
          const blocks = xml.split('<entry>').slice(1)
          const items: VideoItem[] = []

          for (const block of blocks) {
            const id = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim()
            const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1]
            if (!id || !rawTitle) continue

            const publishedRaw = block.match(/<published>([^<]+)<\/published>/)?.[1]?.trim()
            const descRaw = block.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]
            const title = decodeXmlEntities(rawTitle)
            const date = publishedRaw
              ? new Date(publishedRaw).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              : ''
            const description = descRaw ? decodeXmlEntities(descRaw).slice(0, 160) : ''

            items.push({
              _id: `yt-rss-${id}`,
              title,
              youtubeUrl: `https://www.youtube.com/watch?v=${id}`,
              channel: 'Chef Surendra Rawat',
              date,
              description,
              isLiveFeed: true,
            })
          }

          return items
        } catch {
          if (attempt === 0) continue
          return []
        }
      }
      return []
    })()
  }

  const all = await cachedRssPromise
  return all.slice(0, limit)
}

export async function mergeVideosWithLiveYouTube(sanityVideos: any[] = []): Promise<VideoItem[]> {
  const live = await fetchLatestYouTubeVideos(15)
  const seen = new Set<string>()
  const merged: VideoItem[] = []

  // Prioritize newest live YouTube uploads first, then Sanity curated archive
  for (const item of [...live, ...(sanityVideos || [])]) {
    const id = getYouTubeId(item?.youtubeUrl || '')
    if (!id || seen.has(id)) continue
    seen.add(id)
    merged.push({
      ...item,
      title: decodeXmlEntities(item.title || ''),
      description: item.description ? decodeXmlEntities(item.description) : '',
    })
  }
  return merged
}
