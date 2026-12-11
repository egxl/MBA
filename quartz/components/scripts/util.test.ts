import test, { describe } from "node:test"
import assert from "node:assert"
import { FullSlug } from "../../util/path"
import { resolveCanonicalFetchUrl, resolveClientHref } from "./util"

describe("resolveCanonicalFetchUrl", () => {
  test("preserves server trailing-slash redirect on /id/ folder index routes", () => {
    const req = new URL(
      "http://localhost:8080/id/courses/mk1-organizational-behavior-managing-people#mod1",
    )
    const resolved = resolveCanonicalFetchUrl(
      req,
      "http://localhost:8080/id/courses/mk1-organizational-behavior-managing-people/",
    )
    assert.strictEqual(
      resolved.toString(),
      "http://localhost:8080/id/courses/mk1-organizational-behavior-managing-people/#mod1",
    )
    assert.strictEqual(new URL("../../rabuan", resolved).pathname, "/id/rabuan")
  })

  test("preserves explicit hash on responseUrl without duplicating", () => {
    const req = new URL("http://localhost:8080/id/courses/mk1#old")
    const resolved = resolveCanonicalFetchUrl(req, "http://localhost:8080/id/courses/mk1/#new")
    assert.strictEqual(resolved.toString(), "http://localhost:8080/id/courses/mk1/#new")
  })

  test("falls back to requestedUrl when responseUrl is empty or cross-origin", () => {
    const req = new URL("http://localhost:8080/id/easter-egg")
    assert.strictEqual(resolveCanonicalFetchUrl(req, "").toString(), req.toString())
    assert.strictEqual(
      resolveCanonicalFetchUrl(req, "https://other.example/x").toString(),
      req.toString(),
    )
  })
})

describe("resolveClientHref", () => {
  test("resolves from locale root on 404 pages instead of relative ./ paths", () => {
    assert.strictEqual(
      resolveClientHref("404" as FullSlug, "courses/index" as FullSlug, "id"),
      "/id/courses/",
    )
    assert.strictEqual(
      resolveClientHref("404" as FullSlug, "concepts/tvm" as FullSlug, "id"),
      "/id/concepts/tvm",
    )
    assert.strictEqual(resolveClientHref("404" as FullSlug, "index" as FullSlug, "id"), "/id/")
    assert.strictEqual(
      resolveClientHref("404" as FullSlug, "courses/index" as FullSlug, "en"),
      "/courses/",
    )
  })

  test("preserves relative resolution on regular pages", () => {
    assert.strictEqual(
      resolveClientHref("courses/mk1/index" as FullSlug, "concepts/tvm" as FullSlug, "id"),
      "../../concepts/tvm",
    )
  })
})
