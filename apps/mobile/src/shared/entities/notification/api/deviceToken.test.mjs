import assert from "node:assert/strict";
import test from "node:test";
import { registerDeviceToken, unregisterDeviceToken } from "./deviceToken.ts";

const ok = { data: { success: true, message: "ok" } };

test("registers the device push token with its platform", async () => {
  const calls = [];
  const client = {
    async post(path, body) {
      calls.push({ path, body });
      return ok;
    },
  };

  await registerDeviceToken({ token: "fcm-token", platform: "android" }, client);

  assert.deepEqual(calls, [
    {
      path: "/api/device-tokens",
      body: { token: "fcm-token", platform: "android" },
    },
  ]);
});

test("unregisters the device push token with a request body", async () => {
  const calls = [];
  const client = {
    async delete(path, config) {
      calls.push({ path, config });
      return ok;
    },
  };

  await unregisterDeviceToken({ token: "fcm-token" }, client);

  assert.deepEqual(calls, [
    { path: "/api/device-tokens", config: { data: { token: "fcm-token" } } },
  ]);
});

test("throws when the backend rejects the token", async () => {
  const client = {
    async post() {
      return {
        data: { success: false, code: "VALIDATION_FAILED", message: "bad" },
      };
    },
  };

  await assert.rejects(registerDeviceToken({ token: "" }, client));
});
