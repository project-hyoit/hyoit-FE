import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_COORDINATES,
  resolveWeatherCoordinates,
  roundCoordinates,
} from "./coordinates.ts";

test("rounds device coordinates to about 1km precision", () => {
  assert.deepEqual(roundCoordinates({ lat: 35.159545, lon: 126.852601 }), {
    lat: 35.16,
    lon: 126.85,
  });
});

test("uses the device position when it is valid", () => {
  assert.deepEqual(resolveWeatherCoordinates({ lat: 35.1595, lon: 126.8526 }), {
    lat: 35.16,
    lon: 126.85,
  });
});

test("falls back to Seoul when there is no usable position", () => {
  assert.deepEqual(resolveWeatherCoordinates(null), DEFAULT_COORDINATES);
  assert.deepEqual(resolveWeatherCoordinates(undefined), DEFAULT_COORDINATES);
  assert.deepEqual(
    resolveWeatherCoordinates({ lat: Number.NaN, lon: 126.9 }),
    DEFAULT_COORDINATES,
  );
  assert.deepEqual(
    resolveWeatherCoordinates({ lat: 120, lon: 126.9 }),
    DEFAULT_COORDINATES,
  );
});
