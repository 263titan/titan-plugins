import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = resolve(root, "schemas/plugin-manifest.v1.schema.json");
const schema = JSON.parse(await readFile(schemaPath, "utf8"));

if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema") {
  throw new Error("Plugin manifest schema must declare JSON Schema 2020-12");
}
if (schema.type !== "object" || schema.additionalProperties !== false) {
  throw new Error("Plugin manifest must be a closed object");
}
if (!Array.isArray(schema.required) || !schema.properties || typeof schema.properties !== "object") {
  throw new Error("Plugin manifest schema is missing required properties");
}
for (const key of schema.required) {
  if (!(key in schema.properties)) throw new Error(`Required property is not defined: ${key}`);
}
if (schema.properties.manifestVersion?.const !== 1) {
  throw new Error("Unsupported manifest version contract");
}
if (schema.properties.entrypoint?.pattern !== "^(?!/)(?!.*\\\\.\\\\.)[A-Za-z0-9_./-]+$") {
  throw new Error("Entrypoint must reject absolute paths and parent traversal");
}
const capabilities = schema.properties.capabilities?.items?.enum;
if (!Array.isArray(capabilities) || capabilities.length === 0 || new Set(capabilities).size !== capabilities.length) {
  throw new Error("Capability allow-list must be non-empty and unique");
}
if (schema.properties.signature?.properties?.algorithm?.const !== "ed25519") {
  throw new Error("Manifest signature algorithm must remain Ed25519");
}
console.log("Plugin manifest schema integrity checks passed.");
