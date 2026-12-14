import assert from "node:assert/strict";
import test from "node:test";
import { unregisterPushTokenWith } from "./unregisterPushToken.ts";

function createDeps(overrides = {}) {
  const calls = { unregister: [], getToken: 0, getPermission: 0 };
  const deps = {
    knownToken: null,
    pendingRegistration: null,
    readKnownToken: () => null,
    isDevice: true,
    platform: "android",
    getPermission: async () => {
      calls.getPermission += 1;
      return "granted";
    },
    getToken: async () => {
      calls.getToken += 1;
      return "fcm-device-token";
    },
    unregister: async (token) => {
      calls.unregister.push(token);
    },
    ...overrides,
  };
  return { deps, calls };
}

test("unregisters the token registered in this session", async () => {
  const { deps, calls } = createDeps({ knownToken: "fcm-known-token" });

  assert.equal(await unregisterPushTokenWith(deps), "unregistered");
  assert.deepEqual(calls.unregister, ["fcm-known-token"]);
  assert.equal(calls.getToken, 0);
});

test("waits for an in-flight registration before logging out", async () => {
  let token = null;
  const pendingRegistration = new Promise((resolve) =>
    setTimeout(() => {
      token = "fcm-late-token";
      resolve();
    }, 5),
  );
  const { deps, calls } = createDeps({
    pendingRegistration,
    readKnownToken: () => token,
  });

  await unregisterPushTokenWith(deps);

  assert.deepEqual(calls.unregister, ["fcm-late-token"]);
  assert.equal(calls.getToken, 0);
});

test("reads the device token when registration failed this session", async () => {
  const { deps, calls } = createDeps({
    pendingRegistration: Promise.reject(new Error("network")),
  });

  await unregisterPushTokenWith(deps);

  assert.deepEqual(calls.unregister, ["fcm-device-token"]);
});

test("never asks for permission and skips when it is not granted", async () => {
  const { deps, calls } = createDeps({ getPermission: async () => "denied" });

  assert.equal(await unregisterPushTokenWith(deps), "skipped");
  assert.equal(calls.getToken, 0);
  assert.equal(calls.unregister.length, 0);
});

test("skips on simulators and on platforms without FCM push", async () => {
  const simulator = createDeps({ isDevice: false });
  assert.equal(await unregisterPushTokenWith(simulator.deps), "skipped");

  const ios = createDeps({ platform: "ios" });
  assert.equal(await unregisterPushTokenWith(ios.deps), "skipped");
  assert.equal(ios.calls.getPermission, 0);
});
