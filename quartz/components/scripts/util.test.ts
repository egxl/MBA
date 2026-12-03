import test, { describe } from "node:test"
import assert from "node:assert"
import { resolveCanonicalFetchUrl } from "./util"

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
