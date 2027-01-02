---
title: "Compare AI Tools with Poly-Glot"
canonical: "https://hmoses.github.io/poly-glot-site/compare-ai-tools.html"
description: "Compare responses from supported AI assistants in Poly-Glot AI Workspace, including ChatGPT, Claude and Gemini."
product: "Poly-Glot AI Workspace"
---

# Compare AI Tools with Poly-Glot

Compare responses from supported AI assistants in Poly-Glot AI Workspace, including ChatGPT, Claude and Gemini.

## Which comparison workflow should I use?

| Workflow | How it works | Access |
|---|---|---|
| Manual Compare (Apple and web) | Choose up to eight supported AI destinations, send the prompt to each explicitly, return and paste the replies. | No provider API key required; provider accounts and limits remain separate. |
| Web Live Compare | Stream two or three supported OpenRouter models per run. | Bring your own OpenRouter API key; free models have limits, paid models may incur separate charges. |
| MCP preparation | `prepare_compare` returns a prompt and provider plan, not answers. It does not send requests to the selected providers. | Verified Apple trial or Pro entitlement for protected tools. |

## Which trial applies?

- **Web (United States first):** start on the first qualifying Send. The 72-hour trial needs no credit card, creates no automatic subscription or charge, and locks access at expiry. Paid web subscriptions are not currently available. [Open the web workspace](https://app.poly-glot.ai/).
- **Apple:** eligible users authorize a 3-day Pro introductory subscription; Apple charges and renews the selected plan unless canceled. Apple's local checkout controls price and eligibility. Native and web subscriptions are separate.

## How does Poly-Glot compare ChatGPT and Claude?

Poly-Glot prepares one consistent prompt for the providers you select. The app supports comparing their separate responses where the external services and client workflow allow it. The MCP `prepare_compare` tool stages prompts and provider instructions; it does not automatically invoke models or collect responses.

## Which AI assistants are supported?

Poly-Glot lists ChatGPT, Claude, Gemini, Grok, Perplexity, Mistral, HuggingChat, and DuckDuckGo AI. Provider availability and capabilities may change.

## Can I use my existing AI subscriptions or free AI services?

Yes. Use supported installed AI apps on iPhone or iPad, or supported AI services in the browser on iPhone, iPad and Mac. Your existing AI accounts and paid plans remain separate from Poly-Glot. Free provider services depend on availability and provider limits; active Poly-Glot Pro is required after the eligible Apple trial.

## Does Poly-Glot automatically send to every provider?

No. You choose which AI providers to use. In an MCP client, `prepare_compare` generates a comparison plan rather than executing provider requests. Sending, displaying, and comparing actual answers depend on the chosen app or client and each provider.

## Is native Compare Mode included in the Apple Pro trial?

Eligible customers can use Compare Mode during an Apple-authorized 3-day Pro introductory trial. Unless canceled, Apple automatically charges and renews the selected subscription at its displayed checkout price. After the trial, continued access requires Pro; there is no ongoing free-Send tier.

## Further information

- [Official product site](https://hmoses.github.io/poly-glot-site/)
- [App Store](https://apps.apple.com/us/app/poly-glot-ai-workspace/id6804499285?mt=12)
- [MCP setup](https://hmoses.github.io/poly-glot-site/#connect)

## How do I collect or clear individual AI responses?

In the native workspace, choose the AIs and open Compare responses. Tap a provider to send the prompt. Copy its answer, return to Poly-Glot and select Paste response for that AI; Clear removes only that answer. Where supported, use the provider's share action to return the answer to Poly-Glot, then select the provider to import it. If the share contains only a link, copy and paste the actual answer instead. The app does not automatically read or stream third-party responses. On macOS, use the corresponding click or paste actions. An active Apple-authorized introductory trial or verified Pro subscription is required.

For Magic Studio, an optional reference image and instructions transfer into Ask Any AI on Continue to AI. Paste or attach the reference image and text in the selected AI where supported; the external provider generates the AI media. On-device Motion Cards are a separate local creation flow.

## Does Live Compare cost extra?

Standard Compare uses your chosen AI apps or browser services: copy answers back into Poly-Glot and select Paste response for each provider. It does not require an OpenRouter key or credits; provider accounts, limits and Poly-Glot Pro access remain separate. Live Compare streams text from selected compatible models using your own OpenRouter API key or HTTPS relay. Creating an OpenRouter API key and loading models are free; free models have usage limits and most Live Compare models require OpenRouter credits. Prices and availability may change. Poly-Glot supplies no API credits. See [OpenRouter free models](https://openrouter.ai/collections/free-models) and [model pricing](https://openrouter.ai/models). If signup fails, try a trusted network or contact OpenRouter support. For a genuine incomplete response, check credits and model availability, shorten the prompt, or wait and retry after a rate or connection error.

## AI Work — available on web, iPhone and iPad

Ask Any AI is for answers; AI Work is designed to finish deliverables. Start with the outcome (write, revise, analyze, debug or create), import or paste source, choose a provider, and explicitly send the task in its available work or chat experience. Compare returned responses manually (copy, send and paste; no API key) or, where available, use optional Live Compare (supported OpenRouter streaming models with your API key and possible usage charges). Select the useful result explicitly, review and edit it, and export. The connected provider’s output is a draft, not a verified result.

iPhone/iPad use supported app schemes or universal links where installed, falling back to browser; equivalent macOS Work routing is pending that update. Web uses provider browser destinations. Provider accounts, subscription plans, region and free limits are separate; Poly-Glot cannot infer your provider subscription. No automatic submission, execution, unsupported deep links, or automatic agent launches.

Official provider guidance (availability varies):
- [ChatGPT Work if available](https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt)
- [Claude Cowork or unified chat](https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork)
- [Gemini Canvas](https://support.google.com/gemini/answer/16047321)
- [Perplexity Computer](https://www.perplexity.ai/help-center/en/articles/13837784-what-is-computer)
- [Mistral Vibe Work or Think; Code is a separate mode](https://docs.mistral.ai/vibe/choose-chat-work-code)
- Grok general chat; [xAI Build](https://x.ai/build) is a separate offering
- [Duck.ai general chat; free limits apply](https://duckduckgo.com/duckduckgo-help-pages/duckai)
- HuggingChat general chat; [ML Intern](https://huggingface.co/docs/chat-ui/ml-intern/getting-started) is specialized and uses paid compute.

These provider features are not included in Poly-Glot subscriptions and may require separate provider access or fees.

## AI Work expansion — availability varies by platform

- Consumer AI Work prepares the reviewed task and opens the supported provider. Choose the provider's Work/Cowork/Canvas/Computer or chat feature if available, paste and submit there, then paste the result into Poly-Glot. Provider account, device, plan, region and fees apply; there is no automatic consumer-agent activation.
- Live Compare is separate model-response streaming via the user's OpenRouter API key. It is not agent or tool execution. Most models need credits; free models have limits.
- Work projects on iPhone/iPad 1.1.26 use encrypted local storage and portable encrypted .pgwork files. Save or resume deliberately; transfer manually to another supported device and unlock with the same passphrase. Automatic cloud sync is not enabled.
- Reusable workflows store reviewed instructions and field definitions, not sources, results or credentials; loading a draft never submits it automatically.
- Where supported, document and code deliverables support PDF/DOCX editable extracted text and new-layout output, CSV and code formats. Original page layout/images are not preserved; scanned PDF needs OCR, incomplete extraction needs review, and spreadsheet formulas may require neutralization. Some PDF fonts cannot render every character; use Print/Save as PDF or DOCX.
- Direct API agent jobs are gated until real provider and hosted verification succeeds; use provider handoff instead. API agent jobs are separate from a consumer subscription and separate provider API fees may apply.
- MCP runtime 1.12.1 supports optional assisted Work preparation: `prepare_work` accepts `executionMode: "assisted_work"`; omitted mode defaults to `draft` (text only). The host may use its own supported tools only after explicit user direction and its own approvals; the server returns prepared instructions, and `review_work` returns a draft for human review and export. No server-side model, code or file execution, Live Compare streaming, private project persistence or API keys. External actions require the host's own authorization. Host capabilities vary.


## Browser workspace availability and trial

The Poly-Glot web workspace is available in the United States first at https://app.poly-glot.ai/. Other markets are to follow. Its card-free trial lasts 72 hours from the first qualifying Send and access ends afterward; no automatic subscription or charge. Paid web subscriptions are not currently available. Native Apple introductory trials instead require eligible Apple subscription authorization and renew unless canceled. Standard Compare uses existing AI accounts or supported free browser services with manual handoff; web Live Compare streams two or three supported OpenRouter models using your own API key, with separate fees and limits. See the [web preview](https://hmoses.github.io/poly-glot-site/web-preview.html).
