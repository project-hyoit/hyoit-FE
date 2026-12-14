import assert from "node:assert/strict";
import test from "node:test";
import { registerPushToken } from "./registerPushToken.ts";

function createDeps(overrides = {}) {
  const calls = { request: 0, getToken: 0, register: [] };
  const deps = {
    isDevice: true,
    platform: "android",
    getPermission: async () => "granted",
    requestPermission: async () => {
      calls.request += 1;
      return "granted";
    },
    getToken: async () => {
      calls.getToken += 1;
      return "fcm-device-token";
    },
    register: async (request) => {
      calls.register.push(request);
    },
    ...overrides,
  };
  return { deps, calls };
}

test("registers the device FCM token with the platform", async () => {
  const { deps, calls } = createDeps();

  const result = await registerPushToken(deps);

  assert.deepEqual(result, { status: "registered", token: "fcm-device-token" });
  assert.deepEqual(calls.register, [
    { token: "fcm-device-token", platform: "android" },
  ]);
  assert.equal(calls.request, 0);
});

test("asks for permission only when it was never decided", async () => {
  const { deps, calls } = createDeps({ getPermission: async () => "undetermined" });

  const result = await registerPushToken(deps);

  assert.equal(result.status, "registered");
  assert.equal(calls.request, 1);
});

test("does not ask again or register when permission is denied", async () => {
  const { deps, calls } = createDeps({ getPermission: async () => "denied" });

  const result = await registerPushToken(deps);

  assert.deepEqual(result, { status: "skipped", reason: "permission-denied" });
  assert.equal(calls.request, 0);
  assert.equal(calls.register.length, 0);
});

test("skips on simulators", async () => {
  const { deps, calls } = createDeps({ isDevice: false });

  assert.deepEqual(await registerPushToken(deps), {
    status: "skipped",
    reason: "not-device",
  });
  assert.equal(calls.getToken, 0);
});

test("skips iOS because its device token is an APNs token, not FCM", async () => {
  const { deps, calls } = createDeps({ platform: "ios" });

  assert.deepEqual(await registerPushToken(deps), {
    status: "skipped",
    reason: "unsupported-platform",
  });
  assert.equal(calls.request, 0);
  assert.equal(calls.getToken, 0);
});

test("propagates a backend registration failure", async () => {
  const { deps } = createDeps({
    register: async () => {
      throw new Error("server down");
    },
  });

  await assert.rejects(registerPushToken(deps), /server down/);
});
