import { test } from "node:test";
import assert from "node:assert/strict";
import {
  beaufort, bucket, compassPoint, makeFormat, niceStep, normaliseConfig, pickLanguage, tempColor, toMetresPerSecond,
} from "../station-weather-card.js";

test("beaufort follows the WMO limits", () => {
  assert.equal(beaufort(0), 0);
  assert.equal(beaufort(0.3), 1);
  assert.equal(beaufort(5.4), 3);
  assert.equal(beaufort(5.5), 4);
  assert.equal(beaufort(17.2), 8);
  assert.equal(beaufort(40), 12);
  assert.equal(beaufort(null), null);
});

test("wind speeds convert to m/s", () => {
  assert.equal(toMetresPerSecond(36, "km/h"), 10);
  assert.ok(Math.abs(toMetresPerSecond(10, "kn") - 5.14444) < 1e-6);
  assert.equal(toMetresPerSecond(7, "m/s"), 7);
  assert.equal(toMetresPerSecond(null, "m/s"), null);
});

test("compass points round to the nearest of eight", () => {
  const p = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  assert.equal(compassPoint(0, p), "N");
  assert.equal(compassPoint(22, p), "N");
  assert.equal(compassPoint(23, p), "NE");
  assert.equal(compassPoint(350, p), "N");
  assert.equal(compassPoint(-90, p), "W");
  assert.equal(compassPoint(null, p), null);
});

test("numbers follow the locale", () => {
  assert.equal(makeFormat("en")(3.14159), "3.1");
  assert.equal(makeFormat("nb")(3.14159), "3,1");
  assert.equal(makeFormat("en")(null), "-");
});

test("language falls back to English", () => {
  assert.equal(pickLanguage(null, "nb"), "nb");
  assert.equal(pickLanguage(null, "nb-NO"), "nb");
  assert.equal(pickLanguage("en", "nb"), "en");
  assert.equal(pickLanguage(null, "de"), "en");
});

test("config needs a weather entity or a temperature sensor", () => {
  assert.throws(() => normaliseConfig({}), /weather/);
  assert.equal(normaliseConfig({ weather: "weather.home" }).weather, "weather.home");
  const c = normaliseConfig({ entities: { temperature: "sensor.t", wind_speed: "sensor.w" }, sun: false });
  assert.equal(c.e.temp, "sensor.t");
  assert.equal(c.e.wind, "sensor.w");
  assert.equal(c.sun, null);
  assert.equal(c.history, true);
});

test("bucket averages and carries values forward", () => {
  const m = 60e3;
  const pts = [[0, 1], [5 * m, 3], [40 * m, 10]];
  const out = bucket(pts, 0, 45 * m, "mean", 15 * m);
  assert.deepEqual(out.map((p) => p[1]), [2, 2, 10]);
  assert.deepEqual(bucket(pts, 0, 45 * m, "max", 15 * m).map((p) => p[1]), [3, 3, 10]);
  assert.deepEqual(bucket([], 0, 1), []);
});

test("chart steps are round numbers", () => {
  assert.equal(niceStep(0.7), 1);
  assert.equal(niceStep(3), 5);
  assert.equal(niceStep(23), 25);
});

test("temperature colours run cold to warm", () => {
  assert.equal(tempColor(-20), "rgb(37,125,224)");
  assert.equal(tempColor(30), "rgb(244,114,48)");
});
