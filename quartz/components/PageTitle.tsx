import { FullSlug, pathToRoot, joinSegments } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { i18n } from "../i18n"
import { portalI18n } from "../i18n/portal"
import { getLocaleCode } from "../util/locale"

const PageTitle: QuartzComponent = ({ fileData, cfg, displayClass }: QuartzComponentProps) => {
  const title = cfg?.pageTitle ?? i18n(cfg.locale).propertyDefaults.title
  const p = portalI18n(cfg.locale)
  let baseDir: string
  if (fileData.slug === "404") {
    const pathname = new URL(`https://${cfg.baseUrl ?? "example.com"}`).pathname
    const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`
    baseDir = getLocaleCode(cfg.locale) === "id" ? `${normalizedPath}id/` : normalizedPath
  } else {
    baseDir = pathToRoot(fileData.slug!)
  }
  const logoPath = joinSegments(baseDir as FullSlug, "static/logo.png")

  return (
    <h2 class={classNames(displayClass, "page-title")}>
      <a href={baseDir} aria-label={p.nav.homeAria} title={title} class="site-logo-link">
        <img class="site-logo" src={logoPath} alt={title} width="1024" height="240" />
      </a>
    </h2>
  )
}

PageTitle.css = `
.page-title {
  font-size: 1.75rem;
  margin: 0;
  border: none;
  border-bottom: none;
  padding-bottom: 0;
  font-family: var(--titleFont);
}

.page-title a.site-logo-link {
  display: block;
  text-decoration: none;
  border: none;
  border-bottom: none;
  outline: none;
  box-shadow: none;
  line-height: 0;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease;
}

.page-title a.site-logo-link:hover {
  transform: scale(1.02);
  opacity: 0.9;
}

.page-title a.site-logo-link:active {
  transform: scale(0.98);
}

.page-title .site-logo {
  display: block;
  max-width: 100%;
  height: auto;
  max-height: 52px;
  border: none;
  border-bottom: none;
  outline: none;
  box-shadow: none;
  object-fit: contain;
  transition: opacity 0.2s ease, filter 0.2s ease;
}

:root[saved-theme="dark"] .page-title .site-logo {
  filter: brightness(0) invert(1);
}

@media all and (max-width: 799px) {
  .page-title .site-logo {
    max-height: 38px;
    max-width: 145px;
  }
}
`

export default (() => PageTitle) satisfies QuartzComponentConstructor
