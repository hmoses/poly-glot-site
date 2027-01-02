---
title: "Poly-Glot MCP Integrations for AI Clients"
canonical: "https://hmoses.github.io/poly-glot-site/mcp-integrations.html"
description: "What Poly-Glot MCP does, its tools, setup documentation and compatible client requirements."
product: "Poly-Glot AI Workspace"
---

# Poly-Glot MCP Integrations for AI Clients

What Poly-Glot MCP does, its tools, setup documentation and compatible client requirements.

## What is Poly-Glot MCP?

Poly-Glot provides a hosted Streamable HTTP Model Context Protocol server with tools for template discovery, prompt building, comparison preparation, BYOM, language and audio processing, and subscription status. Read-only discovery does not start a trial; Send and restricted tools use verified server-side entitlements.

## How many MCP tools are available?

The current MCP server code registers 17 tools: seven core tools, four BYOM tools, four language and audio tools, and two AI Work tools. Discovery depends on client support and permissions; some tool actions require an authenticated trial or Pro account.
**Complete 17-tool inventory**

- Core: `get_language_options`, `get_subscription_status`, `open_workspace`, `search_templates`, `get_template`, `build_prompt`, `prepare_compare`
- Custom models (BYOM): `get_custom_model_capabilities`, `validate_custom_model`, `run_custom_model`, `prepare_custom_compare`
- AI Work: `prepare_work`, `review_work`
- Language and media: `transcribe_audio`, `detect_language`, `translate_text`, `localize_text`

Canonical MCP tool documentation: https://hmoses.github.io/poly-glot-site/mcp-integrations.html


## Subscription and three-day Pro introductory offer

Choose Pro Monthly or Pro Annual in the existing Poly-Glot iOS, iPadOS or macOS app and explicitly approve the Apple subscription purchase before an eligible three-day Pro trial starts. Unless canceled according to Apple's terms, Apple charges and renews the selected subscription after the offer. The Apple purchase sheet controls storefront pricing and eligibility.

All supported remote MCP clients use the same server-verified account entitlement. No MCP tool starts a trial, collects payment, creates a second subscription, or grants a continuing free Send or unlocked template allowance. Sign in with the same Apple account and restore/link an existing purchase when needed; reconnect the MCP client and run `get_subscription_status` to verify access. If the existing purchase is not recognized, contact support rather than buying it again.

## Can any AI assistant connect to Poly-Glot MCP?

Not necessarily. A client must support the appropriate MCP transport and authentication or connection configuration. Consult the client-specific setup instructions.

## Where can I find the configuration instructions?

See the MCP setup section on the Poly-Glot homepage for the production endpoint and integration overview.

## How to connect Poly-Glot to Claude

For eligible personal Claude plans, open **Connectors → Add → Custom → Web** (or **Add custom connector**). Name the connector **Poly-Glot**, enter the production remote MCP URL `https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/mcp`, review authentication, and finish adding it. For Team or Enterprise workspaces, an authorized owner may need to add the connector under organization settings first. In a Claude conversation, select **+ → Connectors** and enable Poly-Glot.

**Official source:** https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp

## How to invoke Poly-Glot MCP tools in Claude

Claude can choose eligible connected MCP tools from a natural-language conversation. Mention the tool by name if you want a specific action, then review any approval prompts. Here are copyable examples:

1. **Template discovery (entitlement required):** "Use Poly-Glot's search_templates tool to find LinkedIn templates for AI productivity."
2. **Prompt creation (Send action):** "Find an accessible LinkedIn template in Poly-Glot and use build_prompt to create a prompt about AI productivity. Ask for missing template values."
3. **Comparison preparation (Send action; active trial or Pro):** "Use Poly-Glot's prepare_compare tool to prepare this LinkedIn post prompt for ChatGPT, Claude, and Gemini."
4. **Subscription status (read-only):** "Use Poly-Glot's get_subscription_status tool to show what features my account can access."
5. **Open template browser (read-only):** "Use Poly-Glot's open_workspace tool to browse available templates."

**Important distinction:** `search_templates`, `get_template`, `get_language_options`, and `get_subscription_status` are read-only. `build_prompt` and `prepare_compare` are Send actions and require the applicable server-side account entitlement. `prepare_compare` returns a prepared prompt, provider destinations and usage instructions; it **does not** automatically call ChatGPT, Claude or Gemini, does **not** collect their responses, and does **not** guarantee that a graphical workspace opens. A separate `open_workspace` call opens the Poly-Glot template-browser resource where supported by the client, not live multi-model results.

**Illustrative result, not a live execution:** "Poly-Glot prepared your prompt for ChatGPT, Claude, and Gemini. To compare answers, follow each provider's instructions and submit the prompt through an available client workflow."

## Further information

- [Official product site](https://hmoses.github.io/poly-glot-site/)
- [App Store](https://apps.apple.com/us/app/poly-glot-ai-workspace/id6804499285?mt=12)
- [MCP setup](https://hmoses.github.io/poly-glot-site/#connect)


## Troubleshooting Poly-Glot MCP integrations

**Troubleshooting and health endpoints reviewed:** 2026-11-28 (client-specific UI steps last reviewed 2026-10-10)
**Canonical guide:** https://hmoses.github.io/poly-glot-site/mcp-integrations.html#mcp-troubleshooting
**Remote transport:** Streamable HTTP
**Production MCP URL:** `https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/mcp`
**Supported clients:** any compatible remote Streamable HTTP MCP client, including supported configurations of ChatGPT, Claude/Claude Desktop, Cursor, Goose, VS Code and Windsurf. Feature availability is controlled by each client and its plan/workspace settings. Directory listings are discovery surfaces—not alternative MCP endpoints.

### First checks (recommended order)

1. Enter the exact HTTPS production URL ending in `/mcp`. Do not paste the MCP.so, Glama, GitHub or registry listing URL.
2. Configure **remote Streamable HTTP**. Do not use a local stdio command, npm install, local port or a legacy SSE-only setting.
3. Complete any authorization, connector approval and tool-permission prompts required by the client. On the Poly-Glot authorization page, select **Sign in with Apple**, then **Continue**.
4. Refresh/rescan tool discovery; try the public read-only `get_language_options` tool. Template catalog searches remain locked until a verified subscription is active.
5. Run `get_subscription_status` before attempting a Send, comparison or custom-model action.

### Service health and protocol verification

- [MCP service health](https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/healthz)
- [Entitlement service health](https://br-steep-leaf-ae2o29qz-entitlements.compute.c-2.us-east-2.aws.neon.tech/healthz)

A healthy endpoint returns `ok`. This confirms service liveness, not a completed OAuth login, purchase verification or successful tool call. To verify the actual integration, refresh tools through the MCP client, run `get_language_options` and then `get_subscription_status`. If an Apple subscription is not associated with the authenticated account, restore or link the existing purchase rather than buying again. Native app updates do not automatically add new remote MCP tools.

### Client-specific troubleshooting

- **ChatGPT:** Check whether the Plugins custom MCP server configuration is available for your eligible workspace. Configure the production endpoint, approve authorization, scan tools and enable/select the created app in a chat. Official details: https://help.openai.com/en/articles/12584461-developer-mode-and-full-mcp-connectors-in-chatgpt
- **Claude / Claude Desktop:** On an eligible personal plan, use **Connectors → Add → Custom → Web** (or **Add custom connector**) and the production remote MCP URL. In chat use **+ → Connectors** to enable Poly-Glot. Team and Enterprise connectors may first require an administrator to add the remote connector under organization settings. Do not place this remote endpoint in Claude Desktop's local stdio JSON configuration. Official guide: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
- **Cursor:** Add a remote HTTP MCP server in MCP settings. Enable the server, approve tools, then refresh the tool list.
- **Goose:** Configure a remote Streamable HTTP MCP extension, enable it and restart the session if discovery is stale.
- **VS Code:** Use an MCP-capable version/extension, configure an HTTP remote server, confirm workspace trust and tool approval.
- **Windsurf / other clients:** Confirm that the installed client supports remote Streamable HTTP. If only stdio or legacy SSE is offered, consult the client's current compatibility documentation.

### Errors, diagnosis and safe fixes

| Symptom | Check or fix |
| --- | --- |
| Connection failed / 404 | Confirm the `/mcp` suffix and HTTP transport; a browser GET is not a valid MCP tool call; check network and server health. |
| 401 / login loop | Anonymous or invalid-bearer protected MCP calls return HTTP 401 with a Bearer OAuth resource-metadata challenge. Authorize or reconnect in the client. A signed-in account without a verified subscription remains locked. Never share tokens or Apple login credentials. |
| 403 / permission denied | Review client tool permissions, workspace restrictions, and server auth/origin policies; a 403 alone does not prove trial expiry. |
| No tools / outdated tool list | Rescan/refresh and check the current 17 tools; directory metadata may be stale. |
| Trial or subscription lock | Call `get_subscription_status`. Eligible customers begin the 3-day Pro trial after authorizing an Apple subscription. Unless canceled, Apple automatically charges and renews at the displayed price. Continued use of restricted tools requires Pro; there is no ongoing free Send or template allowance. Legacy app-managed trials never cause charges without separate Apple subscription approval. Verify or restore subscriptions in the app. |
| Timeout / 429 / 5xx | Check network/firewall and retry after a delay; verify whether a Send already completed before retrying. |
| Language or audio tool fails | Check supported language using `get_language_options`, input/output options, audio format and permissions. Isolate with `detect_language` or `translate_text`. |
| Custom model / BYOM fails | Call `get_custom_model_capabilities`, then `validate_custom_model`; confirm HTTPS endpoint, adapter, model ID, provider permissions and transient credential. Never publish API keys. |

### MCP tool inventory for diagnosis

- **Discovery and prompt workflows:** `get_language_options`, `get_subscription_status`, `open_workspace`, `search_templates`, `get_template`, `build_prompt`, `prepare_compare`
- **Bring Your Own Model:** `get_custom_model_capabilities`, `validate_custom_model`, `run_custom_model`, `prepare_custom_compare`
- **Language / media:** `transcribe_audio`, `detect_language`, `translate_text`, `localize_text`

When reporting a problem, include the client, transport, tool name, HTTP/error code and approximate time. Do not send passwords, API tokens, private prompts or purchase receipts in public reports. Support: https://hmoses.github.io/poly-glot-site/support.html

### Verified tool behavior and account requirements

- **Discovery is not a Send:** `get_language_options`, `search_templates`, `get_subscription_status`, and `get_custom_model_capabilities` are read-only. They do not start a trial or a charge. Template discovery requires a verified active entitlement; public language and subscription metadata remain readable.
- **An MCP connection is not a Pro subscription:** Public tool discovery can work without a paid subscription; the template catalog, fields, prompt bodies and restricted actions require a verified active entitlement. Without verified authentication, the server does not silently activate a trial or grant Pro.
- **Comparison preparation is not model execution:** `prepare_compare` builds one canonical prompt and provider instructions. It does not automatically invoke ChatGPT, Claude, Gemini, or other built-in providers or collect their responses. Client UI support and any subsequent AI execution are separate.
- **Trial:** Eligible customers authorize an Apple subscription to begin a three-day Pro trial. Unless canceled, the chosen plan renews automatically after the trial at the price displayed by Apple. Continued restricted access requires Pro; earlier app-managed trials never cause charges without separate Apple subscription approval.
- **Restricted features:** Pro template bodies, Compare Mode, BYOM endpoint validation and execution, and processing tools for translation, language detection, localization, and transcription require eligible trial or Pro access, as enforced server-side.
- **Bring Your Own Model:** HTTPS/public-network endpoints are supported. Secrets are transient input, not a persistent Poly-Glot model vault. Custom-model execution and transcription can send supplied text/audio to the configured processing provider; users must review provider privacy terms.
- **Client capabilities:** Tool discovery depends on remote Streamable HTTP support and configured client/workspace permissions. Not every client supports embedded MCP Apps interfaces or all tool behaviors.
- **Verified language set:** EN, ES, FR, DE, IT, PT, NL, RU, ZH, ZH_TW, JA, KO, AR, HI, BN, TR, PL, SV, NO, DA, FI, EL, HE, ID, MS, TH, VI, UK, CS, RO, HU, SK, HR, CA, AF, SW, HA, AM. Do not substitute Bulgarian, Lithuanian, Latvian, or Estonian for actually supported languages.
- **Authoritative repository:** https://github.com/hmoses/poly-glot-ai-workspace (especially `server.js`, `src/cross-platform-tools.js`, `entitlements.js`, `localization.js`). This public guide describes the code contract; use live server status and tool discovery when troubleshooting deployments.

### Source-of-truth notes

The production MCP endpoint and live server/tool catalog determine runtime behavior. Third-party MCP directories can cache stale listings. This guide does not promise that all 17 tools or embedded GUIs work in every client or subscription plan. A client must support the relevant MCP transport and permissions.


## Current pricing contract (verified October 23, 2026)

The hosted MCP integrates with Poly-Glot's verified Apple subscription entitlements. Eligible customers explicitly authorize the 3-day introductory Pro trial in the native iOS/macOS app, followed by paid renewal unless canceled. US reference prices are $9.99 per month and $79.99 per year; the Apple purchase sheet determines storefront price and eligibility. **There is no post-trial recurring free Send, free-template allowance, or MCP-initiated billing.** Public tool and language metadata remain available; the template catalog is locked without a verified active entitlement. Premium prompt-building, comparison and language/BYOM execution require verified access. MCP.so/Glama cached listings can display superseded descriptions; this document and the live entitlement response are more authoritative than those caches.

## December 21 catalog and release alignment

The shared canonical catalog contains 2,075 unique templates, and the hosted MCP root confirms 17 tools, 38 languages and no recurring free allowances. Native Ask Any AI, Create, Magic Studio, Smart Send and Live Compare are not additional hosted MCP tools. Native production-only opt-in analytics is separate from MCP operational reporting and does not grant entitlements. App Store review candidates do not advance the public minimum build.

## MCP widget follow-up (December 25)

If your client displays the MCP template widget, choose Use in this chat to request a follow-up message in the current client, or copy the prompt. Comparison preparation does not send prompts to other AI services or collect replies. The host controls follow-up message delivery. Provider accounts and service charges are separate. Custom-model credentials are separate transient inputs.

## MCP account compatibility, setup, and verification (registry status checked January 2, 2027 UTC)

- Official registry release: 1.12.1 / 17 tools ([latest registry entry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.hmoses%2Fpoly-glot-ai-workspace/versions/latest)); the live remote runtime also reports 1.12.1 / 17 tools (root, initialize and tools/list verified December 30, 2026). On December 25 the registry, public health response and MCP initialize handshake all reported 1.11.3 / 15 tools. Directory metadata can lag the runtime.
- Claude personal accounts: supported remote custom connectors are available on eligible Free, Pro, Max and Ultra plans (Free is limited to one custom connector). In managed Team/Enterprise accounts an owner/admin may need to approve and configure access; individual users authenticate their own account. The Claude custom connector uses OAuth and automatic registration (DCR). [Official Claude instructions](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities).
- ChatGPT personal accounts: the full custom MCP server workflow is not included in personal plans under current OpenAI documentation. Business workspace owners/admins can create custom plugins; Enterprise/Edu administrators can authorize developer roles. In eligible workspaces use Plugins > Add custom MCP server > OAuth; create, install and select the plugin in chat. [Official OpenAI instructions](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).
- Claude Code: install the remote endpoint in the user's configuration and complete the OAuth browser flow. On the Poly-Glot authorization page, select **Sign in with Apple**, then **Continue**. Successful Apple sign-in establishes identity, not paid entitlement.
- Anonymous discovery, subscription status and locked template search remain available. A direct protected tool call without a valid bearer token returns HTTP 401 with a Bearer challenge pointing to OAuth protected resource metadata. Authorize or reconnect the client. An authenticated account without a verified Apple Pro entitlement remains locked; a successful connection or sign-in alone does not unlock Pro.
- Cursor, Goose, VS Code and Windsurf require compatible remote Streamable HTTP and OAuth support. Edition, organization policy, tool permission and trust settings determine availability. Each account must be authorized; managed workspace access does not automatically confer Poly-Glot Pro.
- No separate MCP subscription is required. The same verified Apple subscription (or eligible Apple-authorized three-day introductory offer) unlocks protected actions. An anonymous probe returned `subscriptionRequired`, `isPro: false`, and an empty template search on December 25. This proves the unauthenticated gate, not an individual's Apple subscription.

```sh
claude mcp list
claude mcp get poly-glot
claude mcp add --scope local --transport http poly-glot-http https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/mcp
```

### Claude Code HTTP migration

Inspect the existing connector and its scope first. The example above adds a separate temporary alias, `poly-glot-http`, in local scope; choose another unused alias if it already exists. Do not overwrite or remove an existing connection until you have identified its exact name, transport, scope, and dependencies. Local scope is private to the current project; user scope is private across projects; project scope uses a shared project `.mcp.json` configuration. Select the scope deliberately.

For a project configuration, a remote Streamable HTTP entry is `{"mcpServers":{"poly-glot":{"type":"http","url":"https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/mcp"}}}`. Never embed credentials. Use Claude Code's interactive `/mcp` to select the new connector and complete OAuth in the browser. On Poly-Glot authorization, choose Sign in with Apple and Continue. Test read-only language/subscription status before changing the original. If replacement is necessary, remove only the verified old name with its verified scope, then optionally re-add the canonical alias using the same intended scope. Never remove other connectors or change a shared project config without appropriate approval. [Official Claude Code MCP documentation](https://code.claude.com/docs/en/mcp) and [quickstart](https://code.claude.com/docs/en/mcp-quickstart). Instructions are documented, not an authenticated client test.

After selecting **Sign in with Apple** and **Continue** in the authorization flow, check entitlement without sending to any external AI provider:

> Use Poly-Glot MCP to check my subscription status, find the Unit Test Generator template, open its fields, and build a sample Python pytest prompt.

Tool sequence: `get_subscription_status` → `search_templates` → `get_template` → `build_prompt`. Do not attempt protected tools until the entitlement response confirms access. The client walkthrough gallery at https://hmoses.github.io/poly-glot-site/mcp-integrations.html#pg-mcp-client-demos includes an existing Claude product-widget demo and clearly marked instructional examples for other clients. They are not evidence of live paid subscriber testing.

## AI Work in MCP (live remote runtime 1.12.1; web and iPhone/iPad available)

**Start with the deliverable, not a chat.** Decide what you want to produce (write, revise, analyze, debug, or create), then include that outcome in the existing task field. Import or paste approved source, ask the connected host AI to draft, select its useful result, review and edit it, then copy or export it. There is no separate outcome enumeration in the MCP API. Web and iPhone/iPad AI Work offer guided steps and optional Live Compare; the macOS update remains pending; MCP Work does not run that comparison or start a provider agent.

The remote runtime now registers **17** tools (deployment 84, verified December 28). The original 15 tool schemas are unchanged. The two additive protected tools:
- prepare_work: document or code, text or Markdown; nonempty UTF-8 source up to 100,000 bytes, task up to 10,000; existing UI/input/output language selectors. Returns the exact source and task plus hostMessage, work_prepared, requiresReview=true, execution=host_ai. Wait for explicit user direction before asking the host AI to act.
- review_work: document or code, text or Markdown, nonempty UTF-8 result up to 500,000 bytes, locale selectors. Returns an exact editable draft, status=draft, requiresReview=true, and safe filename polyglot-work.txt or polyglot-work.md. Human review and export are deliberate.

Both tools require OAuth and a verified Apple-authorized trial or Pro subscription. A compatible MCP Apps or ChatGPT widget provides a localized interface in 38 languages, explicit host-message handoff, review/edit and copy/download when the host supports it. Otherwise the host receives the protocol-level text. The server does not execute source code or files, automatically invoke a provider agent or perform paid model calls. Host access, plans and capabilities vary. AI Work is available in the web trial and on iPhone/iPad version 1.1.26. The macOS update remains pending Apple approval.

## AI Work expansion — availability varies by platform

- Consumer AI Work prepares the reviewed task and opens the supported provider. Choose the provider's Work/Cowork/Canvas/Computer or chat feature if available, paste and submit there, then paste the result into Poly-Glot. Provider account, device, plan, region and fees apply; there is no automatic consumer-agent activation.
- Live Compare is separate model-response streaming via the user's OpenRouter API key. It is not agent or tool execution. Most models need credits; free models have limits.
- Work projects on iPhone/iPad 1.1.26 use encrypted local storage and portable encrypted .pgwork files. Save or resume deliberately; transfer manually to another supported device and unlock with the same passphrase. Automatic cloud sync is not enabled.
- Reusable workflows store reviewed instructions and field definitions, not sources, results or credentials; loading a draft never submits it automatically.
- Where supported, document and code deliverables support PDF/DOCX editable extracted text and new-layout output, CSV and code formats. Original page layout/images are not preserved; scanned PDF needs OCR, incomplete extraction needs review, and spreadsheet formulas may require neutralization. Some PDF fonts cannot render every character; use Print/Save as PDF or DOCX.
- Direct API agent jobs are gated until real provider and hosted verification succeeds; use provider handoff instead. API agent jobs are separate from a consumer subscription and separate provider API fees may apply.
- MCP runtime 1.12.1 supports optional assisted Work preparation: `prepare_work` accepts `executionMode: "assisted_work"`; omitted mode defaults to `draft` (text only). The host may use its own supported tools only after explicit user direction and its own approvals; the server returns prepared instructions, and `review_work` returns a draft for human review and export. No server-side model, code or file execution, Live Compare streaming, private project persistence or API keys. External actions require the host's own authorization. Host capabilities vary.
