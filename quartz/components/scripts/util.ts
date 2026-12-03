import { FullSlug, resolveRelative, simplifySlug } from "../../util/path"

export function registerEscapeHandler(outsideContainer: HTMLElement | null, cb: () => void) {
  if (!outsideContainer) return
  function click(this: HTMLElement, e: HTMLElementEventMap["click"]) {
    if (e.target !== this) return
    e.preventDefault()
    e.stopPropagation()
    cb()
  }

  function esc(e: HTMLElementEventMap["keydown"]) {
    if (!e.key.startsWith("Esc")) return
    e.preventDefault()
    cb()
  }

  outsideContainer?.addEventListener("click", click)
  window.addCleanup(() => outsideContainer?.removeEventListener("click", click))
  document.addEventListener("keydown", esc)
  window.addCleanup(() => document.removeEventListener("keydown", esc))
}

export function removeAllChildren(node: HTMLElement) {
  while (node.firstChild) {
    node.removeChild(node.firstChild)
  }
}

// AliasRedirect emits HTML redirects which also have the link[rel="canonical"]
// containing the URL it's redirecting to.
// Extracting it here with regex is _probably_ faster than parsing the entire HTML
// with a DOMParser effectively twice (here and later in the SPA code), even if
// way less robust - we only care about our own generated redirects after all.
const canonicalRegex = /<link rel="canonical" href="([^"]*)">/

export function resolveCanonicalFetchUrl(requestedUrl: URL, responseUrl?: string): URL {
  if (!responseUrl) return requestedUrl
  try {
    const resolved = new URL(responseUrl, requestedUrl)
    if (resolved.origin !== requestedUrl.origin) {
      return requestedUrl
    }
    if (!resolved.hash && requestedUrl.hash) {
      resolved.hash = requestedUrl.hash
    }
    return resolved
  } catch {
    return requestedUrl
  }
}

export function resolveClientHref(
  currentSlug: FullSlug,
  targetSlug: FullSlug,
  locale?: string,
): string {
  if (currentSlug === "404") {
    const root = locale?.toLowerCase().startsWith("id") ? "/id/" : "/"
    const rel = simplifySlug(targetSlug).replace(/^\/+/, "")
    return rel ? `${root}${rel}` : root
  }
  return resolveRelative(currentSlug, targetSlug)
}

export async function fetchCanonical(url: URL): Promise<Response> {
  const res = await fetch(`${url}`)
  if (!res.headers.get("content-type")?.startsWith("text/html")) {
    return res
  }

  // reading the body can only be done once, so we need to clone the response
  // to allow the caller to read it if it's was not a redirect
  const text = await res.clone().text()
  const [_, redirect] = text.match(canonicalRegex) ?? []
  return redirect ? fetch(`${new URL(redirect, url)}`) : res
}
