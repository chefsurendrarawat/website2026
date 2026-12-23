import { createClient } from "@sanity/client"
import { createImageUrlBuilder } from "@sanity/image-url"

export const client = createClient({
  projectId: "fojtkp1x",
  dataset: "production",
  apiVersion: "2024-01-01",
  useCdn: true,
})

const builder = createImageUrlBuilder(client)

export function urlFor(source: any) {
  return builder.image(source).auto("format").quality(80)
}

export function sanityImageUrl(source: any, width: number, height?: number): string {
  if (!source) return ""
  let img = builder.image(source).auto("format").quality(80).width(width)
  if (height) {
    img = img.height(height).fit("crop")
  }
  return img.url()
}

export async function fetchSanity<T>(query: string, params?: Record<string, any>): Promise<T> {
  try {
    return await client.fetch<T>(query, params)
  } catch (err) {
    console.warn("[Sanity] Query failed, returning fallback:", err)
    return (query.includes("[0]") ? null : []) as T
  }
}
