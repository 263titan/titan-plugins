# Titan Plugin Manifest v1

This document defines the first portable metadata contract for Titan plugins. It is a manifest contract only: it does **not** imply that a plugin runtime, installer, registry, sandbox, or signature-verification service is already implemented.

The normative machine-readable schema is [schemas/plugin-manifest.v1.schema.json](../schemas/plugin-manifest.v1.schema.json).

## Minimal manifest

\`\`\`json
{
  "manifestVersion": 1,
  "id": "acme.graphtec-driver",
  "name": "Acme Graphtec Driver",
  "version": "1.2.0",
  "apiVersion": "1.0",
  "entrypoint": "dist/index.js",
  "capabilities": [
    "device.discovery",
    "device.status.read",
    "device.command"
  ],
  "publisher": {
    "name": "Acme"
  }
}
\`\`\`

## Contract rules

- \`id\` is a stable, lowercase reverse-domain-style identifier. Do not change it when the display name changes.
- \`version\` follows SemVer. \`apiVersion\` is the major/minor version of the host plugin API the plugin targets.
- \`entrypoint\` is a package-relative path. It must not be absolute or escape the plugin package directory.
- \`capabilities\` declares the operations the plugin requests. Unknown capabilities must be rejected, not silently granted.
- \`permissions\` narrows access to explicit network hosts and filesystem roots. Omitted permissions mean no access in that category.
- \`minimumHostVersion\` may be used to prevent loading on older hosts.
- \`signature\` reserves a detached Ed25519 signature envelope. A present signature must be verified against a trusted key before loading; the schema alone does not verify signatures.

## Security requirements for a future host

1. Treat plugin packages and manifests as untrusted input.
2. Validate the manifest against this schema and reject unknown fields.
3. Resolve the entrypoint and filesystem permissions after canonicalizing paths; reject traversal, symlinks escaping the package root, and path confusion.
4. Grant only the intersection of declared capabilities, user approval, and host policy.
5. Do not load unsigned third-party code into the privileged Electron/main process.
6. Run third-party plugins out of process or in a hardened sandbox with a narrow, versioned RPC surface. A manifest is not a sandbox.
7. Verify package integrity and publisher signatures before install and again before activation; pin trust keys and define revocation.
8. Enforce host/API compatibility and resource limits. Fail closed on unsupported API versions.
9. Keep secrets, raw device credentials, and arbitrary host filesystem access outside plugin reach.
10. Record install, update, permission, activation, and failure events for audit.

## Capability catalogue

| Capability | Intended scope |
|---|---|
| \`device.discovery\` | Discover supported devices through host-provided adapters |
| \`device.status.read\` | Read approved device status |
| \`device.command\` | Send explicitly supported device commands |
| \`job.read\` | Read permitted production jobs |
| \`job.submit\` | Submit a job through host validation |
| \`job.cancel\` | Cancel a permitted job |
| \`color.profile.read\` | Read approved colour profiles |
| \`color.profile.write\` | Import or modify profiles through host validation |
| \`telemetry.read\` | Read explicitly scoped telemetry |
| \`filesystem.import\` | Import files selected by the user |
| \`filesystem.export\` | Export files to user-approved destinations |
| \`network.outbound\` | Make outbound requests to allow-listed hosts |

The host must still validate every operation at runtime. Declaring a capability does not authorize an operation by itself.

## Versioning

- Additive optional metadata may be introduced in a later manifest version only with a documented compatibility rule.
- Changes to required fields, identifier semantics, or permission meaning require a new \`manifestVersion\`.
- Breaking host API changes require a new \`apiVersion\` major version.
- Plugins must not assume that a newer host API is backward compatible.

## Current implementation status

This repository now contains the v1 JSON Schema and this contract document. Runtime validation, signing/verification, package installation, permission prompts, isolation, and a plugin registry remain future implementation work. Do not describe plugins as secure or installable until those controls exist and are tested.
