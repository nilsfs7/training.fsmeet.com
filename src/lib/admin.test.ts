import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { isAdmin } from "./admin";

const original = process.env.ADMIN_FSMEET_SUBS;

afterEach(() => {
  if (original === undefined) delete process.env.ADMIN_FSMEET_SUBS;
  else process.env.ADMIN_FSMEET_SUBS = original;
});

describe("isAdmin", () => {
  it("allows fsmeet by default", () => {
    delete process.env.ADMIN_FSMEET_SUBS;
    assert.equal(isAdmin({ fsmeetSub: "fsmeet" }), true);
    assert.equal(isAdmin({ fsmeetSub: "FSMeet" }), true);
  });

  it("rejects other usernames and missing sessions", () => {
    delete process.env.ADMIN_FSMEET_SUBS;
    assert.equal(isAdmin({ fsmeetSub: "nilsfs7" }), false);
    assert.equal(isAdmin({ fsmeetSub: "fsmeet2" }), false);
    assert.equal(isAdmin(null), false);
    assert.equal(isAdmin(undefined), false);
  });

  it("uses ADMIN_FSMEET_SUBS when set", () => {
    process.env.ADMIN_FSMEET_SUBS = " admin , NilsFS7 ";
    assert.equal(isAdmin({ fsmeetSub: "nilsfs7" }), true);
    assert.equal(isAdmin({ fsmeetSub: "admin" }), true);
    assert.equal(isAdmin({ fsmeetSub: "fsmeet" }), false);
  });

  it("falls back to fsmeet when the env is blank", () => {
    process.env.ADMIN_FSMEET_SUBS = "  ";
    assert.equal(isAdmin({ fsmeetSub: "fsmeet" }), true);
  });
});
