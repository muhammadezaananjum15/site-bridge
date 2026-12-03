# SiteBridge AI provider credentials

This is the configuration map for the three AI integrations. Credentials belong only in the backend `.env` (or a production secret manager). They are never sent to the browser, committed to Git, or written into usage records. The values pasted into chat are deliberately not repeated here; rotate them because they have been exposed in the conversation.

## Where each credential is used

| Server variable | Provider and endpoint | SiteBridge operation | Credential requirement |
| --- | --- | --- | --- |
| `CLAUDE_API_KEY` | Anthropic Claude Messages: `https://api.anthropic.com/v1/messages`; `backend/server/ai.mjs` → `claude()` | `operational-analysis`: authorized project log, attendance, and expense summaries | Must be an Anthropic-issued key for the direct Anthropic API. Request header is `x-api-key`; model defaults to `claude-sonnet-5-5`. |
| `AGENT_PLATFORM_API_KEY` | Google Gemini Enterprise Agent Platform express mode: `https://aiplatform.googleapis.com/v1/publishers/google/models/{model}:generateContent`; `backend/server/ai.mjs` → `agentPlatform()` | `workflow-draft`: structured work plans with approval points; drafts do not execute or change records | Must be an express mode Agent Platform key; sent in `x-goog-api-key`. This product-specific express mode API is Preview. For production, use Google Cloud IAM/Application Default Credentials and configure a project/location. |
| `GEMINI_API_KEY` | Google Gemini Developer API: `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`; `backend/server/ai.mjs` → `gemini()` | `multimodal-review` for project images/receipts and the public support chatbot | Must have Gemini Developer API access; sent in `x-goog-api-key`. The model defaults to `gemini-3.8-flash`. |
| `GOOGLE_GENAI_API_KEY` | Compatibility fallback for `GEMINI_API_KEY` | Same Gemini operations above when `GEMINI_API_KEY` is empty | Existing deployments can retain this variable; prefer `GEMINI_API_KEY` for new setup. |

The public chatbot calls `POST /api/assistant`, uses Gemini without tenant data, and falls back to product-specific support answers if a model credential is unavailable. AI workspace tasks are routed by `task`; the frontend cannot choose the provider or supply the database context. Provider, model, task, token counts, tenant/user/project, and timestamp are recorded for authorized workspace calls. Public support usage is recorded separately when the database is available.

## Credential compatibility check

The value labeled as the Claude credential in chat has the visible format of a Google API key, not a direct Anthropic API credential. The implementation will not send it to Anthropic and silently leak it to a provider that will reject it. If the intention is the direct Anthropic Messages API, replace it with an Anthropic-issued key in `CLAUDE_API_KEY`.

There is also a distinct **Claude on Google Cloud (Anthropic managed)** product. Google documents Google Cloud IAM/OAuth authentication for that product, not API-key authentication; its workspace endpoint also requires project and Anthropic workspace IDs. A Google API key alone is not sufficient for that route. Configure IAM credentials and the workspace endpoint before switching the Claude adapter to it.

Do not reuse a Gemini Developer API key as an Agent Platform express mode key. Although both requests use the `x-goog-api-key` header, Google documents separate key issuance, API access, and endpoints for those products. No credential is currently hardcoded into the application.

## Secure setup

1. Revoke/rotate the credentials pasted in chat.
2. Obtain the correct key from each provider and confirm the related API/product is enabled for that key.
3. Put each server credential into the matching variable in the backend environment; keep all `NEXT_PUBLIC_*` values free of secrets.
4. Set model IDs through `CLAUDE_MODEL`, `AGENT_PLATFORM_MODEL`, and `GEMINI_MODEL` if provider access differs from the defaults.
5. Deploy the server and check provider status without printing credentials. Requests use a timeout and return generic provider errors to clients.

## Primary provider documentation

- [Anthropic Messages API](https://platform.claude.com/docs/en/api/messages)
- [Claude model IDs](https://platform.claude.com/docs/en/models/overview)
- [Agent Platform express mode API reference](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/express-mode/api-reference)
- [Gemini 3.8 Flash on Agent Platform](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-3-8-flash)
- [Claude on Google Cloud (Anthropic managed)](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/partner-models/claude/anthropic-managed)
