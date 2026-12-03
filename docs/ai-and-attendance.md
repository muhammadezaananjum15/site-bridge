# SiteBridge AI and QR attendance

## AI provider routing

All model calls run in `backend/server/ai.mjs`. The browser never receives provider credentials. The authenticated `/api/ai/assist` route loads only the selected user's authorized project context, applies a monthly tenant request limit, records provider/model/task/token usage in `aiUsage`, and writes an audit event. Prompts, images, and generated answers are not stored in usage records. Model output is advisory and cannot change attendance, finance, approvals, or user records.

| Task | Provider | Work |
| --- | --- | --- |
| `operational-analysis` | Anthropic Claude Messages API | Summarize authorized project logs, attendance, and expenses; identify trends and uncertainty. |
| `workflow-draft` | Gemini Enterprise Agent Platform express mode | Draft a structured, non-executing workflow with approval points. |
| `multimodal-review` | Gemini Developer API `generateContent` | Review an attached JPEG, PNG, or WebP site photo or receipt against authorized project context. |
| Public support chat | Gemini Developer API, with a product FAQ fallback | Answer product questions. Does not receive tenant records or account data. Public calls are rate limited and usage telemetry is recorded where MongoDB is available. |

Configure credentials in the server `.env`, never in browser code or a `NEXT_PUBLIC_*` variable. See [AI_PROVIDER_KEY_USAGE.md](AI_PROVIDER_KEY_USAGE.md) for the environment variable, endpoint, routing, and credential compatibility details. Model IDs and timeouts are controlled by `CLAUDE_MODEL`, `AGENT_PLATFORM_MODEL`, `GEMINI_MODEL`, and `AI_REQUEST_TIMEOUT_MS`.

The current Claude default is `claude-sonnet-5-5`. Direct Anthropic Messages calls require an Anthropic-issued API key. Claude on Google Cloud (Anthropic managed) uses Google Cloud IAM and the `claude.googleapis.com` workspace endpoint; it does not accept an API key in place of IAM. Agent Platform express mode is a Google Cloud preview feature. Its API key is specific to that product; the Gemini Developer API key is separate. For production Agent Platform or Google Cloud Claude, use documented Google Cloud IAM/Application Default Credentials and project/workspace configuration.

Primary API references: [Anthropic Messages](https://platform.claude.com/docs/en/api/messages), [Google Agent Platform express mode API](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/express-mode/api-reference), [Gemini 3.8 Flash guide](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-3-8-flash), and [Claude on Google Cloud (Anthropic managed)](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/partner-models/claude/anthropic-managed).

## QR attendance

Worker codes contain an unguessable random token. MongoDB stores only its SHA-256 hash, with worker, project, and company ownership. Reissuing a code revokes the preceding token. The code contains no worker personal data and is returned only to an authorized contractor or administrator for printing.

Android phones/tablets can use camera-based QR scanning where the browser provides `BarcodeDetector`. Dedicated USB/Bluetooth QR readers that behave like a keyboard can enter the token in the hardware input. Both methods submit to the same authenticated `POST /api/attendance/scan` API and share worker identity, company/project validation, shift rules, duplicate prevention, and the existing attendance collection. A vendor-specific scanner can be added behind the device adapter while keeping this request contract.

Shift settings include start/end time, IANA time zone, grace minutes, and an optional check-in window. A scan uses the configured time zone, records late arrival and early departure, and calculates elapsed hours on check-out. When an existing manual row matches the worker/project/date, the first scan adds check-in metadata to that row instead of creating a duplicate. Corrections and voids append to `attendanceHistory`; voiding preserves the attendance row.

### API shapes

- `POST /api/ai/assist`: `{ task, projectId, prompt, image?: { mimeType, data } }`
- `GET /api/attendance/options`: visible projects and assigned active workers
- `PATCH /api/projects/:projectId/attendance-settings`: `{ startTime, endTime, graceMinutes, timeZone, checkInWindow }`
- `GET /api/attendance/:attendanceId/history`: authorized edit/void history
- `POST /api/attendance/worker-token`: `{ projectId, workerId }`
- `POST /api/attendance/scan`: `{ token, method: "camera" | "hardware" }`

State-changing attendance requests require a SiteBridge session and a verified same-origin or explicitly allowed origin.
