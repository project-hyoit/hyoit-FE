import assert from "node:assert/strict";
import test from "node:test";
import { registerPushToken } from "./registerPushToken.ts";

function createDeps(overrides = {}) {
  const calls = { request: 0, getToken: [], register: [] };
  const deps = {
    isDevice: true,
    platform: "android",
    projectId: "project-1",
    getPermission: async () => "granted",
    requestPermission: async () => {
      calls.request += 1;
      return "granted";
    },
    getToken: async (projectId) => {
      calls.getToken.push(projectId);
      return "ExponentPushToken[abc]";
    },
    register: async (request) => {
      calls.register.push(request);
    },
    ...overrides,
  };
  return { deps, calls };
}

test("registers the Expo push token with the platform", async () => {
  const { deps, calls } = createDeps();

  const result = await registerPushToken(deps);

  assert.deepEqual(result, { status: "registered", token: "ExponentPushToken[abc]" });
  assert.deepEqual(calls.getToken, ["project-1"]);
  assert.deepEqual(calls.register, [
    { token: "ExponentPushToken[abc]", platform: "android" },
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

test("skips on simulators and when the EAS project id is missing", async () => {
  const simulator = createDeps({ isDevice: false });
  assert.deepEqual(await registerPushToken(simulator.deps), {
    status: "skipped",
    reason: "not-device",
  });

  const noProject = createDeps({ projectId: undefined });
  assert.deepEqual(await registerPushToken(noProject.deps), {
    status: "skipped",
    reason: "no-project-id",
  });
  assert.equal(noProject.calls.register.length, 0);
});

test("propagates a backend registration failure", async () => {
  const { deps } = createDeps({
    register: async () => {
      throw new Error("server down");
    },
  });

  await assert.rejects(registerPushToken(deps), /server down/);
});
