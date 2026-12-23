# API X-Ray
### The integration that explains what went wrong

![MIT](https://img.shields.io/badge/license-MIT-106859) ![ServiceNow Lux](https://img.shields.io/badge/ServiceNow-Lux-122f3d) ![PDI](https://img.shields.io/badge/PDI-sample%20data-22604c)

**The API said “200 OK.” The business process said “absolutely not.”**

Two test requests return HTTP 200. Only one is accepted. API X-Ray checks the response body and explains why the first request failed.

![API X-Ray dashboard showing a simulated SAP rejection](docs/dashboard.png)

<!-- Optional demo GIF location: docs/demo.gif. The screenshot is a real PDI capture. -->

## Run a real HTTP check on a PDI

Open the scoped inspector as admin and select **Run contract check**. Choose **Send without cost center**. Choose **Explain in plain English** to reveal the cause and next step from the current server decision. This does not resend the request or call an AI model. Wait for the log match, then choose **Send with CC-410**. Select either reference to review it again. The browser retains the six most recent checks until a refresh. The two requests go to a controlled receiver on the same development instance. These are real POSTs using a synthetic vendor. There is no SAP connection.

![Two HTTP outcomes](docs/contract.png)

**Before installing** — this PDI-only exercise includes an unsigned, stateless POST receiver at `/api/<scope>/checks/fixture/{reference}`. It returns fixed responses for V-2048, rejects other IDs, echoes no supplied content and has no database operations. Do not expose a real vendor API this way. The sender and log lookup require an authenticated admin. No caller can choose the host, credentials, body or target path. The outbound message uses Basic logging, not Basic authentication.

The server validates the parsed **result** object immediately. A GUID in the path lets the read-only trace query find this one call in sys_outbound_http_log. Basic logging is sufficient. Never enable body logging to make this example work. A missing log match may indicate asynchronous logging, disabled outbound logging or a cross-scope restriction. Keep the validation and trace outcomes separate.

**Validation rules** opens the scoped rule table. The Vendor Sync record holds a JSON object of required top-level scalar values. A string such as `$request.vendorId` resolves to a field on the outgoing request. Comparisons are strict. Extra properties are allowed. Edit a rule only in a disposable PDI and preserve the original. Add a server-side caller for each additional integration. The engine accepts HTTP 2xx followed by the configured assertions. The controlled test models a synchronous API. An asynchronous 202 typically needs a later completion check. A successful check does not establish that a real ERP committed a record.

Read [the sender](src/server/probe.js), [the reusable evaluator](src/server/contract.js) and [the metadata lookup](src/server/trace.js). The original eight examples below remain separate simulations.

## Try the example gallery

1. Select **SAP Vendor Sync**. Compare the request’s missing cost center with the rejection in **Response JSON**.
2. Open **Expected schema diff**. The check requires acceptance and the vendor ID. Additional response fields are allowed.
3. Choose **Explain failure in plain English**. The scoped API receives only a sample ID and returns deterministic guidance.
4. Click **Simulate retry**. This applies an example correction in memory and returns to All. The healthy count changes from 3 to 4. Reset restores the original eight calls.
5. Compare Workday’s empty results with Snowflake’s string row count. For an outage, inspect Carrier Label Service and consider duplicate labels before replaying a real request.

[View the diagnostic result](docs/diagnosis.png)

## Three-minute quick start

Allow extra time for the first dependency install, PDI wake-up and deployment. Use a disposable PDI with the Lux framework and builder installed. The tested environment used Brazil Patch 2m, Node 24.18.0, pnpm 10.34.6 and SDK 4.15.0. The minimum Node version in the template is 24.14.1. No commercial AI license or API key is required.

Clone your fork or extract the source ZIP. Replace the example hostname, alias and prefix with yours. Use `pnpm.cmd` for `pnpm` on Windows when PowerShell blocks .ps1 shims.

```sh
git clone https://github.com/guptavarun9988/servicenow.git
cd servicenow/api-xray
pnpm install --frozen-lockfile
pnpm exec now-sdk auth --add https://dev123456.service-now.com --type basic --alias mypdi
pnpm exec now-sdk auth --list
pnpm exec now-sdk query sys_properties --auth mypdi -q "name=glide.appcreator.company.code" -f "name,value"
pnpm exec now-sdk query sys_aix_experience --auth mypdi -q "url_suffix=api-xray" -f "title,url_suffix"
pnpm exec now-sdk query sys_scope --auth mypdi -q "scope=x_12345_api_xray" -f "name,scope"
pnpm run set-scope x_12345_ api_xray --dry-run
pnpm run set-scope x_12345_ api_xray
pnpm run check
pnpm run deploy --auth mypdi
```

For example, a company code of 12345 gives the prefix `x_12345_`. If the suffix or scope is already in use by a different app, stop and choose a clean instance or resolve the conflict. Never overwrite another app. Use `pnpm run set-scope` without arguments for interactive prompts. The second input is the technical app name. Branding and the route stay unchanged. The script validates the 18-character limit, rewrites the project prefix, API path, PDI page, manifests and SDK keys, and generates fresh IDs for a changed scope. Run before the first build. Repeating the same scope keeps IDs stable. Commit your generated keys. A fresh fork does not need an existing instance app.

### Open the application

- **PDI entry** — `/x_12345_api_xray_inspector.do` for the example scope. Substitute your scope. This authenticated direct SDK HTML page uses the same ServiceNow Lux classes and Tailwind layers, bundled locally at build time.
- **Native Lux experience** — `/aiux/api-xray/dashboard` where the platform provides its hosted Lux assets. The test PDI returned 404 for three files under `/sncapps/aix/assets/`, including `aiux-core-loader.js`. Use the PDI entry if the platform reports “Core scripts failed to load”. There is a [matching Community report](https://www.servicenow.com/community/lux-forum/lux-app-fails-with-quot-core-scripts-failed-to-load-quot-on-a/m-p/3620896). This project does not change the instance-wide AIUX setting.
- **Local Lux development** — run `pnpm run dev --auth mypdi` after deploying the server API. Open the URL printed by the SDK and use the dashboard path. Stop the dev server with Ctrl+C. The script invokes `now-sdk run dev`. Deployment invokes `now-sdk install`. Always use the package build script first so the PDI bundle is regenerated.

## How it works

```mermaid
flowchart TD
  Native[Native Lux route] --> UI[Shared Lux layout and dashboard]
  PDI[Scoped PDI entry] --> UI
  Data[Eight synthetic calls] --> UI
  UI --> Inspector[Payload inspector]
  Inspector --> Check[Status and required-value checks]
  Inspector --> Retry[In-memory simulated retry]
  Retry --> UI
  UI --> Explain[Failure explainer]
  Explain -->|Sample ID only| API[Authenticated scoped GET]
  API --> Mock[ApiXrayService mock diagnoses]
```

The comparison checks a required subset of JSON values and types, including the first required array result. It is deliberately narrower than a general JSON Schema validator. Demo ages are illustrative. Retry, selection and filters are temporary. Copied cURL uses reserved .invalid hosts. Do not paste real payloads into this demo.

The example gallery Script Include has a separate admin-only, ACL-aware status lookup. It checks the table, record and field before reading a numeric status. The helper is not exposed through the demo API. Cross-scope permissions vary. No log body, header or credential is needed. HTTP status alone cannot identify a silent business failure.

The optional `x_apixray.llm_endpoint` property is read as a configuration signal only. The mock stays active even when the property exists. For a separately reviewed external integration, use a named REST message and credential alias on the server, allowlist the destination and redact data first. Never store an API key in a client bundle or property URL.

### Verification

```sh
pnpm test
pnpm run lint
pnpm run build
pnpm run test:pdi mypdi dev123456.service-now.com
```

The optional browser test requires Chrome installed, an authenticated basic SDK alias matching the given development host and permission to run a headless browser. It uses an isolated context, blocks off-origin requests, checks the scoped entry at desktop and phone widths and scans the diagnosis state with axe. It exercises Copy JSON and Copy cURL, which replace clipboard contents. Automated checks cannot certify WCAG conformance. Also test a screen reader, 200% zoom and forced colors.

The scoped shell loads the installed version’s compiled Lux core and base stylesheet. It does not load the optional chat host. Recheck this adapter on SDK or Lux upgrades. Keep generated assets and session data out of Git. See [AGENTS.md](AGENTS.md).

## Good first issues

1. Add a fixture for a partial batch rejection with per-row error paths.
2. Add a keyboard-accessible before/after comparison for a simulated retry.
3. Add a validation rule and tests for duplicate external correlation IDs.

## License

MIT © 2026 Varun Gupta. Third-party packages retain their own licenses. This independent sample is not an official ServiceNow product.
