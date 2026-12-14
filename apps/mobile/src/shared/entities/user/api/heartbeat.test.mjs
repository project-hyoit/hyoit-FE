import assert from "node:assert/strict";
import test from "node:test";
import { sendHeartbeat } from "./heartbeat.ts";

test("posts the online heartbeat to the backend", async () => {
  const calls = [];
  const client = {
    async post(path) {
      calls.push(path);
      return {
        data: {
          success: true,
          data: { userId: 1, online: true, ttlSeconds: 90 },
        },
      };
    },
  };

  const result = await sendHeartbeat(client);

  assert.deepEqual(calls, ["/api/profile/heartbeat"]);
  assert.equal(result?.online, true);
  assert.equal(result?.ttlSeconds, 90);
});
