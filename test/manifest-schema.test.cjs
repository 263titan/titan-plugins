const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");

const schema = JSON.parse(readFileSync(resolve("schemas/plugin-manifest.v1.schema.json"), "utf8"));

test("manifest is a closed versioned object with required fields", () => {
  assert.equal(schema.type, "object");
  assert.equal(schema.additionalProperties, false);
  assert.equal(schema.properties.manifestVersion.const, 1);
  for (const key of schema.required) assert.ok(schema.properties[key], `missing schema for ${key}`);
});

test("entrypoint rejects absolute and parent traversal paths", () => {
  const pattern = new RegExp(schema.properties.entrypoint.pattern);
  assert.equal(pattern.test("dist/index.js"), true);
  assert.equal(pattern.test("../outside.js"), false);
  assert.equal(pattern.test("dist/../../outside.js"), false);
  assert.equal(pattern.test("/etc/passwd"), false);
  assert.equal(pattern.test("C:/Windows/system.ini"), false);
});

test("capabilities are an explicit unique allow-list", () => {
  const capabilities = schema.properties.capabilities.items.enum;
  assert.ok(capabilities.length > 0);
  assert.equal(new Set(capabilities).size, capabilities.length);
  assert.equal(capabilities.includes("filesystem.delete"), false);
});

test("signatures are constrained to Ed25519", () => {
  assert.equal(schema.properties.signature.properties.algorithm.const, "ed25519");
});
