import { test } from "node:test"
import assert from "node:assert/strict"
import { load } from "./otp-loader.mjs"

function setup() {
  const calls = []
  const { storyApi } = load("api/story.ts", {
    overrides: {
      "./instance": {
        request: (...args) => { calls.push(["public", ...args]); return Promise.resolve({ entries: [] }) },
        authorizedRequest: (...args) => { calls.push(["authorized", ...args]); return Promise.resolve() },
      },
    },
  })
  return { storyApi, calls }
}

test("public story is anonymous and private history and deletion require authorization", async () => {
  const { storyApi, calls } = setup()
  const signal = new AbortController().signal
  await storyApi.public("case/id", signal)
  await storyApi.own("request/id", signal)
  await storyApi.remove("update/id")
  assert.equal(calls[0][0], "public")
  assert.equal(calls[0][1], "/cases/case%2Fid/story")
  assert.equal(calls[0][2].signal, signal)
  assert.equal(calls[1][0], "authorized")
  assert.equal(calls[1][1], "/adoption-requests/request%2Fid/story")
  assert.equal(calls[2][1], "/story-updates/update%2Fid")
  assert.equal(calls[2][2].method, "DELETE")
})

test("story upload preserves the file and JSON part content type, including free entries", async () => {
  for (const checkpointCode of [null, "MONTH_1"]) {
    const { storyApi, calls } = setup()
    const photo = new File(["photo bytes"], "pet.png", { type: "image/png" })
    await storyApi.create("request", { checkpointCode, caption: null }, photo)
    const [access, path, options] = calls[0]
    assert.equal(access, "authorized")
    assert.equal(path, "/adoption-requests/request/story")
    assert.equal(options.method, "POST")
    assert.equal(options.headers, undefined)
    const update = options.body.get("update")
    assert.equal(update.type, "application/json")
    assert.deepEqual(JSON.parse(await update.text()), { checkpointCode, caption: null })
    assert.equal(options.body.get("photo").name, "pet.png")
    assert.equal(await options.body.get("photo").text(), "photo bytes")
  }
})


test("user pet summaries use the public request without authentication and propagate 404", async () => {
  const calls = []
  const missing = new Error("USER_NOT_FOUND")
  const { usersApi } = load("api/users.ts", {
    overrides: {
      "./instance": {
        request: (...args) => { calls.push(args); return Promise.reject(missing) },
        authorizedRequest: () => { throw new Error("Public pets must not require authentication") },
      },
    },
  })
  const signal = new AbortController().signal
  await assert.rejects(usersApi.stories("user/id", signal), (error) => error === missing)
  assert.equal(calls[0][0], "/users/user%2Fid/stories")
  assert.equal(calls[0][1].signal, signal)
})
