import { FullSlug, joinSegments, pathToRoot, simplifySlug } from "./path"

export type LocaleCode = "en" | "id"
export type TranslationStatus = "source" | "translated" | "fallback"

/**
 * Normalizes a Quartz BCP-47 locale string (e.g. "en-US", "id-ID") to "en" | "id".
 */
export function getLocaleCode(locale?: string): LocaleCode {
  if (!locale) return "en"
  return locale.toLowerCase().startsWith("id") ? "id" : "en"
}

/**
 * Computes the relative href from the current page to its paired counterpart
 * in the opposite locale ("en" at / vs "id" at /id/).
 */
export function buildPairedLocaleHref(slug: FullSlug, currentLocale: LocaleCode): string {
  const safeSlug = (slug === "404" ? "index" : slug) as FullSlug
  const baseDir = pathToRoot(safeSlug)
  const simplified = simplifySlug(safeSlug)
  const relPath = simplified === "/" ? "" : simplified

  if (currentLocale === "en") {
    return relPath ? joinSegments(baseDir, "id", relPath) : `${baseDir}/id/`
  }

  const upPrefix = baseDir === "." ? ".." : `${baseDir}/..`
  return relPath ? joinSegments(upPrefix, relPath) : `${upPrefix}/`
}

/**
 * Returns `baseUrl` (protocol-free, no trailing slash) with `/id` appended when active locale is Indonesian.
 */
export function getLocaleBaseUrl(baseUrl: string | undefined, locale?: string): string {
  const cleanHost = (baseUrl ?? "example.com").replace(/^https?:\/\//i, "").replace(/\/+$/, "")
  return getLocaleCode(locale) === "id" ? `${cleanHost}/id` : cleanHost
}

/**
 * Returns the root pathname (always ending in `/`) for the active locale.
 */
export function getLocaleRootPath(baseUrl: string | undefined, locale?: string): string {
  const pathname = new URL(`https://${getLocaleBaseUrl(baseUrl, locale)}`).pathname
  return pathname.endsWith("/") ? pathname : `${pathname}/`
}

/**
 * Resolves a navigation target href from the active locale root for 404 pages, avoiding double slashes.
 */
export function resolve404LocaleHref(
  baseUrl: string | undefined,
  locale: string | undefined,
  targetSlug: FullSlug,
): string {
  const root = getLocaleRootPath(baseUrl, locale)
  const rel = simplifySlug(targetSlug).replace(/^\/+/, "")
  return rel ? `${root}${rel}` : root
}

/**
 * Constructs an absolute URL for `<link rel="alternate" hrefLang="...">`.
 */
export function buildAlternateAbsoluteUrl(
  baseUrl: string | undefined,
  slug: FullSlug,
  targetLocale: LocaleCode,
): string | null {
  if (!baseUrl || slug === "404") return null
  const cleanHost = baseUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "")
  const simplified = simplifySlug(slug)
  const relPath = simplified === "/" ? "" : simplified.replace(/^\/+/, "")

  if (targetLocale === "id") {
    return relPath ? `https://${cleanHost}/id/${relPath}` : `https://${cleanHost}/id/`
  }

  return relPath ? `https://${cleanHost}/${relPath}` : `https://${cleanHost}/`
}
