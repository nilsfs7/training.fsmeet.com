import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { fsmeetProfileUrl, fsmeetWebUrl } from "./fsmeet-profile";

const originalWeb = process.env.FSMEET_WEB_URL;
const originalApi = process.env.FSMEET_API_URL;

afterEach(() => {
  if (originalWeb === undefined) delete process.env.FSMEET_WEB_URL;
  else process.env.FSMEET_WEB_URL = originalWeb;
  if (originalApi === undefined) delete process.env.FSMEET_API_URL;
  else process.env.FSMEET_API_URL = originalApi;
});

describe("fsmeetWebUrl", () => {
  it("uses FSMEET_WEB_URL and strips trailing slashes", () => {
    process.env.FSMEET_WEB_URL = "https://example.test/";
    assert.equal(fsmeetWebUrl(), "https://example.test");
  });

  it("picks staging when the API is the staging API", () => {
    delete process.env.FSMEET_WEB_URL;
    process.env.FSMEET_API_URL = "https://api.dev.fsmeet.dffb.org/v1";
    assert.equal(fsmeetWebUrl(), "https://dev.fsmeet.dffb.org");
  });

  it("falls back to production", () => {
    delete process.env.FSMEET_WEB_URL;
    process.env.FSMEET_API_URL = "https://api.fsmeet.dffb.org/v1";
    assert.equal(fsmeetWebUrl(), "https://fsmeet.com");
    process.env.FSMEET_API_URL = "http://localhost:3000/v1";
    assert.equal(fsmeetWebUrl(), "https://fsmeet.com");
    delete process.env.FSMEET_API_URL;
    assert.equal(fsmeetWebUrl(), "https://fsmeet.com");
  });
});

describe("fsmeetProfileUrl", () => {
  it("builds /users/{username} and URL-encodes the username", () => {
    delete process.env.FSMEET_WEB_URL;
    process.env.FSMEET_API_URL = "https://api.fsmeet.dffb.org/v1";
    assert.equal(fsmeetProfileUrl("nilsfs7"), "https://fsmeet.com/users/nilsfs7");
    assert.equal(fsmeetProfileUrl("a b/c?d"), "https://fsmeet.com/users/a%20b%2Fc%3Fd");
  });
});
