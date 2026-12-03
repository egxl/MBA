import test, { describe } from "node:test"
import assert from "node:assert"
import { FullSlug } from "./path"
import {
  buildAlternateAbsoluteUrl,
  buildPairedLocaleHref,
  getLocaleBaseUrl,
  getLocaleCode,
  getLocaleRootPath,
  resolve404LocaleHref,
} from "./locale"

describe("locale utilities", () => {
  test("getLocaleCode normalizes Quartz locale strings", () => {
    assert.strictEqual(getLocaleCode("en-US"), "en")
    assert.strictEqual(getLocaleCode("en-GB"), "en")
    assert.strictEqual(getLocaleCode("id-ID"), "id")
    assert.strictEqual(getLocaleCode("id"), "id")
    assert.strictEqual(getLocaleCode(undefined), "en")
  })

  test("buildPairedLocaleHref builds relative EN -> ID URLs", () => {
    assert.strictEqual(buildPairedLocaleHref("index" as FullSlug, "en"), "./id/")
    assert.strictEqual(buildPairedLocaleHref("easter-egg" as FullSlug, "en"), "./id/easter-egg")
    assert.strictEqual(buildPairedLocaleHref("courses/index" as FullSlug, "en"), "../id/courses/")
    assert.strictEqual(
      buildPairedLocaleHref("courses/mk1/week-01/index" as FullSlug, "en"),
      "../../../id/courses/mk1/week-01/",
    )
    assert.strictEqual(
      buildPairedLocaleHref("courses/mk1/week-01/case-a" as FullSlug, "en"),
      "../../../id/courses/mk1/week-01/case-a",
    )
    assert.strictEqual(buildPairedLocaleHref("404" as FullSlug, "en"), "./id/")
  })

  test("buildPairedLocaleHref builds relative ID -> EN URLs", () => {
    assert.strictEqual(buildPairedLocaleHref("index" as FullSlug, "id"), "../")
    assert.strictEqual(buildPairedLocaleHref("easter-egg" as FullSlug, "id"), "../easter-egg")
    assert.strictEqual(buildPairedLocaleHref("courses/index" as FullSlug, "id"), "../../courses/")
    assert.strictEqual(
      buildPairedLocaleHref("courses/mk1/week-01/index" as FullSlug, "id"),
      "../../../../courses/mk1/week-01/",
    )
    assert.strictEqual(
      buildPairedLocaleHref("courses/mk1/week-01/case-a" as FullSlug, "id"),
      "../../../../courses/mk1/week-01/case-a",
    )
    assert.strictEqual(buildPairedLocaleHref("404" as FullSlug, "id"), "../")
  })

  test("buildAlternateAbsoluteUrl constructs hreflang URLs", () => {
    assert.strictEqual(
      buildAlternateAbsoluteUrl("portal.example.com", "index" as FullSlug, "en"),
      "https://portal.example.com/",
    )
    assert.strictEqual(
      buildAlternateAbsoluteUrl("portal.example.com", "index" as FullSlug, "id"),
      "https://portal.example.com/id/",
    )
    assert.strictEqual(
      buildAlternateAbsoluteUrl("portal.example.com", "courses/mk1/index" as FullSlug, "id"),
      "https://portal.example.com/id/courses/mk1/",
    )
    assert.strictEqual(
      buildAlternateAbsoluteUrl("portal.example.com", "courses/mk1/case-a" as FullSlug, "en"),
      "https://portal.example.com/courses/mk1/case-a",
    )
    assert.strictEqual(buildAlternateAbsoluteUrl(undefined, "index" as FullSlug, "en"), null)
    assert.strictEqual(
      buildAlternateAbsoluteUrl("portal.example.com", "404" as FullSlug, "en"),
      null,
    )
  })

  test("getLocaleBaseUrl and getLocaleRootPath append /id for Indonesian locale", () => {
    assert.strictEqual(getLocaleBaseUrl("portal.example.com", "en-US"), "portal.example.com")
    assert.strictEqual(getLocaleBaseUrl("portal.example.com", "id-ID"), "portal.example.com/id")
    assert.strictEqual(
      getLocaleBaseUrl("https://portal.example.com/sub/", "id-ID"),
      "portal.example.com/sub/id",
    )
    assert.strictEqual(getLocaleRootPath("portal.example.com", "en-US"), "/")
    assert.strictEqual(getLocaleRootPath("portal.example.com", "id-ID"), "/id/")
    assert.strictEqual(getLocaleRootPath("portal.example.com/sub", "id-ID"), "/sub/id/")
  })

  test("resolve404LocaleHref avoids double trailing slashes on 404 navigation", () => {
    assert.strictEqual(
      resolve404LocaleHref("portal.example.com", "id-ID", "courses/index" as FullSlug),
      "/id/courses/",
    )
    assert.strictEqual(
      resolve404LocaleHref("portal.example.com", "en-US", "courses/index" as FullSlug),
      "/courses/",
    )
    assert.strictEqual(
      resolve404LocaleHref("portal.example.com", "id-ID", "index" as FullSlug),
      "/id/",
    )
    assert.strictEqual(
      resolve404LocaleHref("portal.example.com/sub", "id-ID", "rabuan/index" as FullSlug),
      "/sub/id/rabuan/",
    )
  })
})
