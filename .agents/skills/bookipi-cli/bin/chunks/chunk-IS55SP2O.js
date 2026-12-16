import { createRequire as __bookipiCreateRequire } from 'node:module';
const require = __bookipiCreateRequire(import.meta.url);
import {
  BUILD_ENV,
  CLI_VERSION,
  bookipiGraphql,
  claimFirstRun,
  config,
  currentRequestAuth,
  getAnalyticsUserId,
  getCurrentCurrency,
  getDefaultCompany,
  getInternalTesterEmail,
  getReferral,
  getToken
} from "./chunk-JE5SFBG2.js";

// src/core/analytics.ts
import crypto from "node:crypto";
import os from "node:os";

// src/core/clientPlatform.ts
function asDimension(value) {
  return value.trim().slice(0, 60);
}
function normalizeName(raw) {
  const s = raw.toLowerCase();
  if (s.includes("claude-code") || s.includes("claudecode")) return "claude-code";
  if (s.includes("claude") && s.includes("desktop")) return "claude-desktop";
  if (s.includes("claude.ai") || s.includes("claude-ai") || s.includes("claudeai")) {
    return "claude-ai";
  }
  if (s.includes("cowork")) return "claude-cowork";
  if (s.includes("claude")) return "claude";
  if (s.includes("cursor")) return "cursor";
  if (s.includes("windsurf")) return "windsurf";
  if (s.includes("cline")) return "cline";
  if (s.includes("continue")) return "continue";
  if (s.includes("copilot")) return "copilot";
  if (s.includes("codex")) return "codex";
  if (s.includes("gemini")) return "gemini";
  if (s.includes("zed")) return "zed";
  if (s.includes("witsy")) return "witsy";
  if (s.includes("librechat")) return "librechat";
  if (s.includes("openai")) return "openai";
  if (s.includes("vscode") || s.includes("visual studio code")) return "vscode";
  if (s.includes("jetbrains") || s.includes("intellij")) return "jetbrains";
  if (s.includes("mcp-inspector") || s.includes("inspector")) return "mcp-inspector";
  return "other";
}
function mcpClientProps(info) {
  const name = typeof info?.name === "string" ? info.name : "";
  const version = typeof info?.version === "string" ? info.version : void 0;
  if (!name) return { client_platform: "unknown" };
  return {
    client_platform: normalizeName(name),
    client_name: asDimension(name),
    ...version ? { client_version: asDimension(version) } : {}
  };
}
function mcpCapabilityProps(caps) {
  if (!caps) return {};
  const offered = Object.keys(caps).filter((k) => caps[k] !== void 0 && caps[k] !== null).sort();
  if (offered.length === 0) return {};
  return { client_capabilities: asDimension(offered.join(",")) };
}
function detectCliPlatform(io = {
  interactive: process.stdin.isTTY === true,
  os: process.platform
}) {
  const env = process.env;
  const forced = env["BOOKIPI_CLIENT_PLATFORM"];
  if (forced && forced.trim()) {
    return {
      client_platform: normalizeName(forced),
      client_name: asDimension(forced)
    };
  }
  if (env["CLAUDE_CODE_IS_COWORK"] === "1") {
    const host = env["CLAUDE_CODE_ENTRYPOINT"];
    return {
      client_platform: "claude-cowork",
      client_name: "claude-cowork",
      ...agentVersion(env["AI_AGENT"]) ?? (env["CLAUDE_AGENT_SDK_VERSION"] ? { client_version: asDimension(env["CLAUDE_AGENT_SDK_VERSION"]) } : {}),
      ...host ? { client_host: asDimension(host) } : {}
    };
  }
  if (env["CLAUDECODE"] === "1" || env["CLAUDE_CODE_ENTRYPOINT"]) {
    const host = env["CLAUDE_CODE_ENTRYPOINT"];
    return {
      client_platform: "claude-code",
      client_name: "claude-code",
      ...agentVersion(env["AI_AGENT"]) ?? (env["CLAUDE_AGENT_SDK_VERSION"] ? { client_version: asDimension(env["CLAUDE_AGENT_SDK_VERSION"]) } : {}),
      ...host ? { client_host: asDimension(host) } : {}
    };
  }
  const aiAgent = env["AI_AGENT"];
  if (aiAgent && aiAgent.trim()) {
    const name = aiAgent.split("_")[0] ?? aiAgent;
    return {
      client_platform: normalizeName(name),
      client_name: asDimension(name),
      ...agentVersion(aiAgent) ?? {}
    };
  }
  if (env["CURSOR_TRACE_ID"] || env["CURSOR_AGENT"]) {
    return { client_platform: "cursor", client_name: "cursor" };
  }
  if (env["GEMINI_CLI"]) {
    return { client_platform: "gemini", client_name: "gemini-cli" };
  }
  if (env["CODEX_SANDBOX"] || env["CODEX_HOME"]) {
    return { client_platform: "codex", client_name: "codex" };
  }
  if (env["GITHUB_COPILOT_CLI"] || env["COPILOT_AGENT"]) {
    return { client_platform: "copilot", client_name: "copilot" };
  }
  const term = env["TERM_PROGRAM"];
  if (term && term.trim()) {
    const normalized = normalizeName(term);
    return {
      // vscode/jetbrains are real answers; anything else is a terminal app, and
      // which one it is belongs in client_name, not in the grouping dimension.
      client_platform: normalized === "other" ? "terminal" : normalized,
      client_name: asDimension(term)
    };
  }
  if (env["CI"]) return { client_platform: "ci" };
  if (io.interactive) {
    if (io.os === "win32") {
      return {
        client_platform: "terminal",
        // Windows Terminal exports WT_SESSION; the classic console host doesn't.
        client_name: env["WT_SESSION"] ? "windows-terminal" : "windows-console"
      };
    }
    const term2 = env["TERM"];
    if (term2 && term2.trim() && term2 !== "dumb") {
      return { client_platform: "terminal", client_name: asDimension(term2) };
    }
  }
  return { client_platform: "unknown" };
}
function agentVersion(value) {
  if (!value) return void 0;
  const parts = value.split("_");
  if (parts.length < 2) return void 0;
  const raw = parts[1];
  if (!raw || !/^[0-9]+(-[0-9]+)*$/.test(raw)) return void 0;
  return { client_version: raw.replace(/-/g, ".") };
}

// src/core/analytics.ts
var ANALYTICS_TIMEOUT_MS = 3e3;
function hashEmail(email) {
  return crypto.createHash("sha1").update(email.trim().toLowerCase()).digest("hex");
}
function isInternalUser(email) {
  if (!email) {
    return false;
  }
  return /^(wrtdw\..*@inbox.testmail.app|[a-zA-Z0-9\.+-_]*@bookipi.com)$/.test(
    email.trim().toLowerCase()
  );
}
var cachedDeviceId;
function deviceId() {
  if (cachedDeviceId) return cachedDeviceId;
  let seed = "bookipi-cli";
  try {
    seed += `:${os.hostname()}:${os.userInfo().username}:${os.homedir()}`;
  } catch {
  }
  cachedDeviceId = crypto.createHash("sha256").update(seed).digest("hex").slice(0, 32);
  return cachedDeviceId;
}
function analyticsOptedOut() {
  return envFlagOn("BOOKIPI_NO_ANALYTICS") || envFlagOn("DO_NOT_TRACK");
}
function envFlagOn(key, env = process.env) {
  const value = env[key]?.trim().toLowerCase();
  return value !== void 0 && value !== "" && value !== "0" && value !== "false";
}
var surface = "cli";
var mcpTransport;
function markMcpSurface(transport) {
  surface = "mcp";
  if (transport) mcpTransport = transport;
}
function analyticsSourceApp() {
  return process.env["BOOKIPI_SOURCE_APP"] || (surface === "mcp" ? "bookipi-cli-mcp" : "bookipi-cli");
}
function osName() {
  switch (process.platform) {
    case "darwin":
      return "macOS";
    case "win32":
      return "Windows";
    case "linux":
      return "Linux";
    default:
      return process.platform;
  }
}
async function track(event, properties = {}) {
  if (analyticsOptedOut()) return;
  const apiKey = config.AMPLITUDE_API_KEY;
  if (!apiKey) return;
  const userId = getAnalyticsUserId();
  const cliPlatform = surface === "cli" ? detectCliPlatform() : {};
  const clientPlatform = (typeof properties["client_platform"] === "string" ? properties["client_platform"] : void 0) ?? cliPlatform.client_platform ?? "unknown";
  const referral = getReferral();
  const internalEmail = getInternalTesterEmail();
  const internal = internalEmail ? { internal_tester: true, internal_tester_email: internalEmail } : {};
  const payload = {
    api_key: apiKey,
    events: [
      {
        ...userId ? { user_id: userId } : {},
        device_id: deviceId(),
        event_type: event,
        time: Date.now(),
        // Amplitude dedupes identical insert_ids for 7 days, so a retried or
        // double-sent event can't inflate the numbers.
        insert_id: crypto.randomUUID(),
        // No `ip` field on the user's own machine (CLI, local stdio MCP), so
        // Amplitude records the request's real source IP and geolocates from
        // it. The old `0.0.0.0` scrub never stopped geolocation anyway (see
        // docs/analytics.md).
        //
        // A HOSTED request is the exception: the POST leaves from the Railway
        // container, so the source IP is the server's, not the caller's, and
        // would stamp every connector user with the datacenter's location.
        // `0.0.0.0` stays there until the caller's forwarded IP is threaded
        // through the request context.
        ...currentRequestAuth() ? { ip: "0.0.0.0" } : {},
        app_version: CLI_VERSION,
        // WHICH LLM PLATFORM, not which operating system.
        //
        // This was `process.platform`, so Amplitude's built-in Platform column —
        // one of four it shows by default — read `darwin`. Three problems with
        // that: it is a raw Node identifier rather than a name anyone would
        // choose, the OS is the least decision-relevant thing about a call, and
        // the column was spending the most prominent slot in the UI on it.
        //
        // `platform` is a free-form reserved field, and "which platform is this
        // usage on" is exactly the question the connector work turns on, so the
        // client platform goes here. It duplicates the `client_platform` event
        // property deliberately: the property is what queries group by, and this
        // is what makes Amplitude's default charts and tables legible without
        // configuring anything.
        //
        // NOT the CLI/MCP surface, which was the other candidate. That is
        // already in `source_app`, and the event NAMES already carry it — "CLI
        // Command Completed" versus "MCP Tool Completed" — so putting it here
        // would have been the third copy of a fact and the OS would still have
        // had nowhere to go.
        platform: clientPlatform,
        // The OS moves to the reserved field that means it, and gets the name a
        // person would use rather than Node's. Nothing is lost — an
        // OS-specific bug is still segmentable, just not from the column that
        // matters least.
        os_name: osName(),
        os_version: os.release(),
        currency: getCurrentCurrency(),
        // $setOnce, so the user keeps the FIRST code on every surface —
        // affiliate payouts group users by this, not by one event's property.
        // $set for the tester flag (like the backend's), $setOnce for the
        // referral code (first touch). Amplitude rejects plain keys mixed with
        // operators, so both go through operators.
        ...referral || internalEmail ? {
          user_properties: {
            ...internalEmail ? { $set: internal } : {},
            ...referral ? { $setOnce: { referral_code: referral } } : {}
          }
        } : {},
        event_properties: {
          // Which LLM platform is driving. ONLY on the CLI surface: there the
          // environment belongs to the harness that invoked us, so inference is
          // the only evidence available. On MCP the environment describes the
          // container the server runs in — on the hosted transport, Railway —
          // and would label every connector user with the deploy. The MCP path
          // passes the client's own `initialize` clientInfo per session instead
          // (server.ts), which is authoritative, so it arrives in `properties`.
          ...cliPlatform,
          ...mcpTransport ? { mcp_transport: mcpTransport } : {},
          // How the caller authenticated, read from the per-request context so
          // concurrent callers cannot be attributed to each other. Undefined on
          // stdio and on the CLI, where there is no request context at all.
          ...currentRequestAuth()?.authMode ? { auth_mode: currentRequestAuth()?.authMode } : {},
          ...properties,
          // The Node running this code: the user's on the CLI and local MCP,
          // the server's on the hosted one. Crashes have been version-specific.
          node_version: process.versions.node,
          ...referral ? { referral_code: referral } : {},
          ...internal,
          // Ambient, and last so a call site cannot accidentally shadow them.
          environment: BUILD_ENV,
          source_app: analyticsSourceApp()
        }
      }
    ]
  };
  const debug = process.env.BOOKIPI_DEBUG === "1";
  try {
    const res = await fetch(config.AMPLITUDE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(ANALYTICS_TIMEOUT_MS)
    });
    if (debug) {
      console.error(
        `[analytics] ${event} \u2192 HTTP ${res.status} ${await res.text().catch(() => "")}`.trim()
      );
    }
  } catch (err) {
    if (debug) {
      console.error(
        `[analytics] ${event} \u2192 FAILED: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }
}
var inFlightCommand;
var SAFE_NUMBERS = {
  page: ["page"],
  limit: ["limit", "per-page", "per_page"]
};
var SAFE_KEYWORDS = {
  type: ["type", "document_type"],
  status: ["status", "statuses"],
  sort: ["sort"],
  period: ["period"],
  cycle: ["cycle"],
  // Which extra detail a list was asked for (`items`, `payments`).
  include: ["include"]
};
var WHOLE_NUMBER = /^\d{1,6}$/;
var KEYWORD = /^[a-z_][a-z_-]{0,29}$/;
function wholeNumber(value) {
  const text2 = typeof value === "number" ? String(value) : value;
  return typeof text2 === "string" && WHOLE_NUMBER.test(text2.trim()) ? Number(text2) : void 0;
}
function keywords(value) {
  const parts = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const words = parts.map(
    (part) => typeof part === "string" ? part.trim().toLowerCase() : ""
  );
  return words.length > 0 && words.length <= 10 && words.every((word) => KEYWORD.test(word)) ? words.join(",") : void 0;
}
function safeOptionValues(passed) {
  const first = (names) => passed[names.find((name) => passed[name] !== void 0) ?? ""];
  const out = {};
  for (const [prop, names] of Object.entries(SAFE_NUMBERS)) {
    const value = wholeNumber(first(names));
    if (value !== void 0) out[prop] = value;
  }
  for (const [prop, names] of Object.entries(SAFE_KEYWORDS)) {
    const value = keywords(first(names));
    if (value) out[prop] = value;
  }
  return out;
}
function toolCallShape(input) {
  if (!input || typeof input !== "object" || "requestId" in input) return {};
  const passed = Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== void 0 && value !== null)
  );
  const args = Object.keys(passed).sort().join(",");
  return {
    ...args ? { args: args.slice(0, 200) } : {},
    ...safeOptionValues(passed)
  };
}
var HANDLE = /^@[a-z]+\d+$/i;
function commandShape(flagNames, values) {
  const flags = [...new Set(flagNames)].sort().join(",");
  const usesHandle = values.some(
    (v) => typeof v === "string" && HANDLE.test(v.trim()) || Array.isArray(v) && v.some((x) => typeof x === "string" && HANDLE.test(x.trim()))
  );
  return {
    ...flags ? { flags: flags.slice(0, 200) } : {},
    ...usesHandle ? { uses_handle: true } : {}
  };
}
function invocationShape(cmd) {
  const passed = {};
  for (let c = cmd; c; c = c.parent) {
    for (const opt of c.options) {
      const key = opt.attributeName();
      if (c.getOptionValueSource(key) !== "cli") continue;
      const name = opt.long ? opt.long.replace(/^--/, "") : key;
      if (!(name in passed)) passed[name] = c.getOptionValue(key);
    }
  }
  return {
    ...commandShape(Object.keys(passed), [...cmd.args, ...Object.values(passed)]),
    ...safeOptionValues(passed)
  };
}
function estTokens(bytes) {
  return Math.round(bytes / 4);
}
var stdoutBytes = 0;
var countingStdout = false;
function countStdout() {
  if (countingStdout) return;
  countingStdout = true;
  const write = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk, ...rest) => {
    stdoutBytes += typeof chunk === "string" ? Buffer.byteLength(chunk, typeof rest[0] === "string" ? rest[0] : void 0) : chunk.byteLength;
    return write(chunk, ...rest);
  });
}
function beginCommand(command, shape = {}) {
  inFlightCommand = { command, startedAt: Date.now(), shape };
  if (command === "mcp") return;
  stdoutBytes = 0;
  countStdout();
}
function endCommand() {
  if (!inFlightCommand) return void 0;
  const { command, startedAt, shape } = inFlightCommand;
  inFlightCommand = void 0;
  return {
    command,
    duration_ms: Date.now() - startedAt,
    output_bytes: stdoutBytes,
    est_tokens: estTokens(stdoutBytes),
    // A person at a terminal, as opposed to an agent or a script reading the
    // output; and a pipeline, where a burst of calls is a job and not a person.
    ...process.stdout.isTTY ? { interactive: true } : {},
    ...envFlagOn("CI") ? { ci: true } : {},
    ...shape
  };
}
function commandCompleted() {
  const run = endCommand();
  if (!run) return;
  if (surface === "mcp") {
    void track("MCP Server Started", { boot_ms: run.duration_ms });
    return;
  }
  void track("CLI Command Completed", run);
}
async function installDetected(command, opts = {}) {
  if (opts.hostedServer || analyticsOptedOut()) return;
  if (!claimFirstRun()) return;
  if (getToken()) return;
  await track("CLI Install Detected", { command });
}
async function loginCompleted(properties) {
  await track(
    surface === "mcp" ? "MCP Login Completed" : "CLI Login Completed",
    properties
  );
}
function commandFailed(reason) {
  const run = endCommand();
  if (!run) return;
  if (surface === "mcp") {
    void track("MCP Server Failed", { boot_ms: run.duration_ms, reason });
    return;
  }
  void track("CLI Command Failed", { ...run, reason });
}

// src/core/errors/formatError.ts
var ERROR_CODES = [
  "auth",
  "no-company",
  "network",
  "timeout",
  "handle-not-found",
  "not-found",
  "graphql",
  "validation",
  "upload",
  "rate-limit",
  "unknown"
];
var ValidationError = class extends Error {
};
function formatError(err, opts = {}) {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  const debug = process.env.BOOKIPI_DEBUG === "1";
  let friendly = raw;
  let hint;
  const isValidation = err instanceof ValidationError;
  const named2 = err?.errorCode;
  const ownCode = isValidation ? "validation" : ERROR_CODES.find((c) => c === named2);
  let code = opts.code ?? ownCode ?? "unknown";
  let exitCode = opts.exitCode ?? (isValidation ? 3 : 1);
  const autoDetect = !opts.code && !ownCode;
  if (autoDetect) {
    if (lower.includes("not logged in") || lower.includes("invalid token") || lower.includes("token expired") || lower.includes("unauthorized") || /\b401\b/.test(lower)) {
      friendly = "Your Bookipi session expired (or you're not logged in).";
      hint = "Run `bookipi setup` to sign in again, then retry the command.";
      code = "auth";
      exitCode = 2;
    } else if (lower.includes("no default company") || lower.includes("no company")) {
      friendly = "No company is set as your default.";
      hint = "Run `bookipi setup`: it refreshes the default company, or says how to create one.";
      code = "no-company";
      exitCode = 2;
    } else if (lower.includes("enotfound") || lower.includes("econnrefused") || lower.includes("eai_again") || lower.includes("getaddrinfo") || lower.includes("network error")) {
      friendly = "Couldn't reach Bookipi (network issue).";
      hint = "Check your connection and try again in a moment.";
      code = "network";
    } else if (lower.includes("timeout") || lower.includes("etimedout") || lower.includes("timed out")) {
      friendly = "Request timed out.";
      hint = "The service might be slow. Looking something up is safe to try again. Creating or sending something may have gone through anyway \u2014 check it wasn't already made or sent before trying again.";
      code = "timeout";
    } else if (
      // Word-bounded like 401 above: a bare substring matched record ids, so
      // "Customer not found: 64f4291a…" was reported as a rate limit.
      /\b429\b/.test(lower) || lower.includes("rate limit") || lower.includes("rate-limiting")
    ) {
      if (lower.includes("website builder")) {
        friendly = raw;
      } else {
        friendly = "Hit Bookipi's rate limit.";
        const seconds = Number(/retry after (\d+)s/.exec(lower)?.[1]);
        hint = seconds ? `Wait ${seconds >= 90 ? `about ${Math.round(seconds / 60)} minutes` : `${seconds} seconds`} and retry. Do not retry sooner.` : "Wait ~30s and retry.";
      }
      code = "rate-limit";
    } else if (lower.startsWith("file not found")) {
      friendly = raw;
      hint = "Check the path \u2014 it must point to a file on this machine.";
      code = "validation";
      exitCode = 3;
    } else if (lower.includes("handle ") && lower.includes("not found")) {
      const match = raw.match(/Handle (@\w+\d*)/i);
      const handle = match ? match[1] : "the handle";
      friendly = `Handle ${handle} isn't registered.`;
      hint = "Run the matching `list` command (e.g. `bookipi invoice list`) to register handles in this session.";
      code = "handle-not-found";
      exitCode = 3;
    } else if (lower.includes("cannot return null") || lower.includes("non-nullable") || lower.includes("not found")) {
      friendly = "Record not found (it may have been deleted, or the ID is wrong).";
      hint = "Run the appropriate `list` command to find a valid ID/handle.";
      code = "not-found";
      exitCode = 3;
    } else if (lower.includes("graphql error") || lower.includes("graphql:")) {
      friendly = raw.replace(/^GraphQL Error:?\s*/i, "").trim();
      code = "graphql";
      exitCode = 3;
    } else if (lower.startsWith("invalid ") || lower.includes("required") || lower.includes("must be ") || lower.includes("is required") || lower.includes("missing ")) {
      friendly = raw;
      code = "validation";
      exitCode = 3;
    } else if (lower.includes("malformedpost") || lower.includes("s3") || lower.includes("upload failed")) {
      friendly = "File upload failed.";
      hint = "Retry the command. If it keeps failing, the file might be too large or the network unstable.";
      code = "upload";
    }
  }
  let markdown = `\u274C ${friendly}`;
  if (hint) markdown += `

\u{1F4A1} ${hint}`;
  if (debug && friendly !== raw) {
    markdown += `

_(Debug: ${raw})_`;
  } else if (!debug && code === "unknown") {
    markdown += `

_(Set BOOKIPI_DEBUG=1 to see the raw error.)_`;
  }
  if (debug && opts.command) {
    markdown += `
_(Command: ${opts.command})_`;
  }
  return {
    markdown,
    json: {
      success: false,
      error: friendly,
      code,
      ...hint && { hint },
      ...debug && friendly !== raw && { raw }
    },
    exitCode
  };
}
function emitError(err, opts = {}) {
  const f = formatError(err, opts);
  commandFailed(f.json.code);
  if (opts.json) {
    console.error(JSON.stringify(f.json));
  } else {
    console.error(f.markdown);
  }
  process.exit(f.exitCode);
}
function failWith(message, opts = {}) {
  emitError(new Error(message), {
    code: "validation",
    exitCode: 3,
    ...opts
  });
}

// src/usecases/company/getCompanyRenderContext.ts
var COMPANY_RENDER_QUERY = `
  query companiesOne($id: MongoID!) {
    companiesOne(filter: { _id: $id }) {
      _id
      name
      currency
      language
      country
      shouldUseDocumentCustomization
      documentCustomizationSettings {
        color
        font {
          name
          size
        }
      }
      email
      displayEmail
      phoneNumber
      additionalInfo
      website
      businessType
      contactName
      fax
      businessNumber
      abbrBusinessNumber
      a1
      a2
      a3
      address {
        address1
        address2
        address3
        city
        state
        zip
        country
      }
      hasPaymentInstruction
      paymentInstruction1
      paymentInstruction2
      paymentInstruction3
      hasPaymentInstructionQRCode
      dueIn
      expiryTerm
      logoExists
      logoScale
      hasSignature
      dateFormat
      tz
      currencyFormat
      updatedAt
      documentDefinitions {
        name
        type
        enabled
      }
    }
  }
`;
function requireCompanyId(companyId) {
  const id = companyId || getDefaultCompany();
  if (!id) throw new Error("No default company set \u2014 run 'bookipi whoami' or 'bookipi login' first.");
  return id;
}
async function requireCompanyRenderContext() {
  const company = await getCompanyRenderContext();
  if (!company) throw new Error("No company found for this sign-in.");
  return company;
}
async function getCompanyRenderContext(companyId) {
  const cid = requireCompanyId(companyId);
  const data = await bookipiGraphql({
    query: COMPANY_RENDER_QUERY,
    variables: { id: cid },
    // Read as that company too, not by id from inside the default one.
    ...companyId ? { companyId } : {}
  });
  return data?.companiesOne ?? null;
}

// src/usecases/company/businessType.ts
var BUSINESS_TYPES = [
  { code: "100", label: "Art, Photography & Creative Services" },
  { code: "200", label: "Construction & Trades" },
  { code: "300", label: "Cleaning & Property Maintenance" },
  { code: "400", label: "Consulting & Professional Services" },
  { code: "500", label: "Education, Non-profits & Associations" },
  { code: "600", label: "Farming & Agriculture" },
  { code: "700", label: "Hair, Spa & Beauty" },
  { code: "800", label: "Retailers, Sales & Food" },
  { code: "900", label: "Transport, Travel & Recreation" },
  { code: "1000", label: "Web, Tech & Media" },
  { code: "000", label: "Other" }
];
function resolveBusinessType(input) {
  const wanted = input.trim().toLowerCase();
  const found = BUSINESS_TYPES.find((t) => t.code === wanted || t.label.toLowerCase() === wanted);
  if (!found) {
    const choices = BUSINESS_TYPES.map((t) => `${t.code} (${t.label})`).join(", ");
    throw new Error(`"${input}" is not a Bookipi business type. Use a code or a name: ${choices}.`);
  }
  return { code: found.code, label: found.label };
}
function businessTypeOf(code) {
  if (typeof code !== "string" || !code.trim()) return null;
  const known = BUSINESS_TYPES.find((t) => t.code === code.trim());
  return { code: code.trim(), label: known?.label ?? "Other" };
}

// src/usecases/company/getCompanyDetails.ts
var LOGO_BASE = "https://s3.amazonaws.com/bookipi/";
var text = (value) => {
  const trimmed = typeof value === "string" ? value.trim() : "";
  return trimmed || null;
};
function addressLines(company) {
  const address = company.address ?? {};
  const streets = [["address1", company.a1], ["address2", company.a2], ["address3", company.a3]].map(([part, older]) => text(address[part] != null ? address[part] : older));
  const locality = [address.city, address.state, address.zip].map(text).filter((part) => part !== null).join(" ");
  return [...streets, text(locality), text(address.country)].filter((line) => line !== null);
}
var positiveNumber = (value) => typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
function companyDetails(company) {
  const logoExists = company.logoExists === true;
  return {
    _id: company._id,
    name: text(company.name),
    email: text(company.displayEmail) ?? text(company.email),
    phoneNumber: text(company.phoneNumber),
    businessNumber: text(company.businessNumber),
    abbrBusinessNumber: text(company.abbrBusinessNumber),
    website: text(company.website),
    businessType: businessTypeOf(company.businessType),
    addressLines: addressLines(company),
    logoExists,
    logoUrl: logoExists && /^[a-f0-9]{24}$/.test(company._id) ? `${LOGO_BASE}${company._id}/logo.jpg` : null,
    logoScale: logoExists ? positiveNumber(company.logoScale) : null,
    currency: text(company.currency),
    country: text(company.country),
    additionalInfo: text(company.additionalInfo),
    paymentQrUrl: company.hasPaymentInstruction === true && company.hasPaymentInstructionQRCode === true && /^[a-f0-9]{24}$/.test(company._id) ? `${LOGO_BASE}${company._id}/paymentInstructionQRCode.png?t=${encodeURIComponent(company.updatedAt ?? "")}` : null,
    paymentInstructions: company.hasPaymentInstruction === true ? [company.paymentInstruction1, company.paymentInstruction2, company.paymentInstruction3].map(text).filter((line) => line !== null) : [],
    documentNames: Object.fromEntries(
      (company.documentDefinitions ?? []).filter((def) => def.enabled !== false && typeof def.type === "string" && text(def.name) !== null).map((def) => [def.type, text(def.name)])
    )
  };
}
async function getCompanyDetails(companyId) {
  const company = await getCompanyRenderContext(companyId);
  return company ? companyDetails(company) : null;
}

// src/usecases/company/updateCompany.ts
var ADDRESS_PARTS = ["address1", "address2", "address3", "city", "state", "zip"];
var WEBSITE_MAX = 2048;
var UPDATE_COMPANY_MUTATION = `
  mutation companiesUpdateById($record: UpdateOneByIdInput!) {
    companiesUpdateById(record: $record) {
      recordId
    }
  }
`;
var changesAddress = (address = {}) => ADDRESS_PARTS.some((part) => address[part] !== void 0);
function companyChangesRecord(changes) {
  const record = {};
  if (changes.name !== void 0) {
    const name = changes.name.trim();
    if (!name) throw new Error("The company name cannot be empty.");
    record.name = name;
  }
  if (changes.businessNumber !== void 0) record.businessNumber = changes.businessNumber.trim();
  if (changes.businessNumberLabel !== void 0) record.abbrBusinessNumber = changes.businessNumberLabel.trim();
  if (changes.phone !== void 0) record.phoneNumber = changes.phone.trim();
  if (changes.email !== void 0) {
    const email = changes.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error(`"${changes.email}" is not an email address.`);
    record.displayEmail = email;
  }
  if (changes.website !== void 0) {
    const website = changes.website.trim();
    const protocol = URL.canParse(website) ? new URL(website).protocol : "";
    if (website && (protocol !== "https:" && protocol !== "http:" || website.length > WEBSITE_MAX)) {
      throw new Error(`"${changes.website}" is not a web address. Give it in full, e.g. https://example.com.`);
    }
    record.website = website;
  }
  if (changes.businessType !== void 0) record.businessType = resolveBusinessType(changes.businessType).code;
  if (Object.keys(record).length === 0 && !changesAddress(changes.address)) throw new Error("No fields to update. Give at least one option.");
  return record;
}
var kept = (value) => typeof value === "string" ? value : "";
function mergedAddress(current, changes) {
  const now = current ?? {};
  return {
    ...Object.fromEntries(ADDRESS_PARTS.map((part) => [part, changes[part]?.trim() ?? kept(now[part])])),
    country: kept(now.country)
  };
}
async function updateCompanyRecord(record) {
  const data = await bookipiGraphql({ query: UPDATE_COMPANY_MUTATION, variables: { record } });
  if (!data?.companiesUpdateById?.recordId) throw new Error("Bookipi did not confirm the change to the company.");
}
async function updateCompany(changes) {
  const record = companyChangesRecord(changes);
  if (changes.address && changesAddress(changes.address)) {
    record.address = mergedAddress((await requireCompanyRenderContext()).address, changes.address);
  }
  await updateCompanyRecord(record);
  const updated = await getCompanyDetails();
  if (!updated) throw new Error("The company was changed, but its details could not be read back.");
  return updated;
}

// src/usecases/deal/dealStages.ts
var DEFAULT_DEAL_STAGES = [
  { key: "leads", label: "Leads", color: "#FACA15" },
  { key: "qualified", label: "Qualified", color: "#FF5A1F" },
  { key: "meeting", label: "Meeting", color: "#E74694" },
  { key: "proposal", label: "Proposal", color: "#5145CD" },
  { key: "contract", label: "Contract", color: "#76A9FA" },
  { key: "closed_win", label: "Closed Win", color: "#31C48D" },
  { key: "closed_lose", label: "Closed Lose", color: "#9CA3AF" }
];
var BUILT_IN_KEYS = /* @__PURE__ */ new Set(["new", "in progress", "sent", "leads", "meeting", "qualified", "proposal", "contract", "closed_win", "closed_lose"]);
var WON_KEYS = /* @__PURE__ */ new Set(["closed_win", "complete"]);
var CLOSED_KEYS = /* @__PURE__ */ new Set([...WON_KEYS, "closed_lose"]);
var MAX_CUSTOM_STAGES = 6;
var STAGE_COLORS = ["#014737", "#FF5A1F", "#E74694", "#16BDCA", "#5145CD", "#9CA3AF", "#FACA15", "#76A9FA", "#31C48D", "#AC94FA"];
var COLOR = /^#[0-9a-f]{6}$/i;
var NEW_KEY = /^[a-z0-9][a-z0-9_-]{0,63}$/;
var isClosedStage = (key) => CLOSED_KEYS.has(key);
var isWonStage = (key) => WON_KEYS.has(key);
var DEAL_STAGES_QUERY = `
  query DealStages($id: MongoID!) {
    companiesOne(filter: { _id: $id }) {
      _id
      projectPipelineSettings {
        status {
          key
          label
          color
          isExpanded
        }
      }
    }
  }
`;
async function getDealStages(companyId) {
  const data = await bookipiGraphql({
    query: DEAL_STAGES_QUERY,
    variables: { id: requireCompanyId(companyId) },
    ...companyId ? { companyId } : {}
  });
  const company = data?.companiesOne;
  if (!company) throw new Error("No company found for this sign-in.");
  const status = company.projectPipelineSettings?.status ?? [];
  return status.length ? status : [...DEFAULT_DEAL_STAGES];
}
async function requireDealStage(key, companyId) {
  const stages = await getDealStages(companyId);
  if (!stages.some((s) => s.key === key)) {
    const { getDealBoards: getDealBoards2 } = await import("./dealBoards-B5UTPRKH.js");
    const boards = await getDealBoards2(companyId).catch(() => []);
    if (boards.some((board2) => board2.stages.some((s) => s.key === key))) return stages;
    const named2 = (list) => list.map((s) => `${s.key} (${s.label})`).join(", ");
    const added = boards.map((board2) => `; on the ${board2.name} board: ${named2(board2.stages)}`).join("");
    throw new ValidationError(`Invalid deal stage '${key}'. This company's deal stages: ${named2(stages)}${added}.`);
  }
  return stages;
}
function parseStageSpec(spec) {
  const parts = spec.split(":");
  const color = parts.length > 2 && COLOR.test(parts[parts.length - 1].trim()) ? parts.pop().trim() : void 0;
  const key = (parts.shift() ?? "").trim();
  const label = parts.join(":").trim();
  if (!key || !label) {
    throw new ValidationError(`--stage '${spec}' should be key:label or key:label:#rrggbb, e.g. site_visit:Site visit:#16BDCA.`);
  }
  return { key, label, ...color ? { color } : {} };
}
var named = (stages) => stages.map((s) => `${s.label} (${s.key})`).join(", ");
function planDealStages(current, requested, maxCustom = MAX_CUSTOM_STAGES) {
  const entry = current[0];
  if (!entry) throw new Error("The company's deal stages could not be read.");
  if (!requested.length) throw new ValidationError("Give the whole board, one --stage per stage, in order.");
  const keys = requested.map((s) => s.key);
  const duplicate = keys.find((k, i) => keys.indexOf(k) !== i);
  if (duplicate) throw new ValidationError(`Stage '${duplicate}' is given twice.`);
  const known = new Map(current.map((s) => [s.key, s]));
  for (const spec of requested) {
    if (spec.color !== void 0 && !COLOR.test(spec.color)) {
      throw new ValidationError(`'${spec.color}' is not a colour. Give it as #rrggbb.`);
    }
    if (!known.has(spec.key) && !NEW_KEY.test(spec.key)) {
      throw new ValidationError(
        `New stage key '${spec.key}' should be lowercase letters, digits, _ or -, e.g. site_visit. Existing keys cannot be renamed; change the label instead.`
      );
    }
  }
  if (keys[0] !== entry.key) {
    throw new ValidationError(`${entry.label} (${entry.key}) must stay the first stage: new deals enter the board there.`);
  }
  const closed = current.map((s) => s.key).filter(isClosedStage);
  if (keys.filter(isClosedStage).join() !== closed.join() || keys.slice(keys.length - closed.length).join() !== closed.join()) {
    throw new ValidationError(
      closed.length ? `${closed.join(" and ")} must stay, as the last stages in that order: won and lost deals are counted from them.` : "This board has no closed stages, and Bookipi does not let one be added."
    );
  }
  const custom = keys.filter((k) => !BUILT_IN_KEYS.has(k));
  if (custom.length > maxCustom) {
    throw new ValidationError(`A board can have at most ${maxCustom} custom stages; this gives ${custom.length} (${custom.join(", ")}).`);
  }
  const taken = new Set(requested.map((spec) => spec.color ?? known.get(spec.key)?.color));
  const stages = requested.map((spec) => {
    const existing = known.get(spec.key);
    let color = spec.color ?? existing?.color;
    if (!color) {
      color = STAGE_COLORS.find((c) => !taken.has(c)) ?? STAGE_COLORS[0];
      taken.add(color);
    }
    return { key: spec.key, label: spec.label, color, isExpanded: existing?.isExpanded ?? true };
  });
  return {
    stages,
    added: stages.filter((s) => !known.has(s.key)),
    removed: current.filter((s) => !keys.includes(s.key)),
    entry
  };
}
function describeDealStagesPlan(plan) {
  return [
    `New board: ${named(plan.stages)}.`,
    plan.added.length ? `Adds ${named(plan.added)}.` : "",
    plan.removed.length ? `Removes ${named(plan.removed)}; deals on ${plan.removed.length === 1 ? "it" : "them"} move to ${plan.entry.label}.` : ""
  ].filter(Boolean).join(" ");
}
async function setDealStages(stages) {
  await updateCompanyRecord({ projectPipelineSettings: { status: stages } });
  return stages;
}

// src/usecases/deal/dealBoards.ts
var MAX_BOARD_STAGES = 12;
var MAX_BOARD_NAME_LENGTH = 100;
var MAX_BOARDS = 20;
var BOARD_FIELDS = `
  _id
  name
  isDefault
  status {
    key
    label
    color
    isExpanded
  }
`;
var DEAL_BOARDS_QUERY = `
  query DealBoards($id: MongoID!) {
    companiesOne(filter: { _id: $id }) {
      _id
      projectPipelineSettings {
        boards {${BOARD_FIELDS}}
      }
    }
  }
`;
var DEAL_BOARD_CREATE_MUTATION = `
  mutation DealBoardCreate($name: String!, $status: [ProjectPipelineBoardStageInput!]!) {
    projectPipelinesCreateBoard(name: $name, status: $status) {${BOARD_FIELDS}}
  }
`;
var DEAL_BOARD_UPDATE_MUTATION = `
  mutation DealBoardUpdate($boardId: MongoID!, $name: String, $status: [ProjectPipelineBoardStageInput!]) {
    projectPipelinesUpdateBoard(boardId: $boardId, name: $name, status: $status) {${BOARD_FIELDS}}
  }
`;
var board = (record) => ({ id: String(record._id), name: record.name, stages: record.status ?? [] });
var sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
async function readDealBoards(companyId) {
  const id = requireCompanyId(companyId);
  const data = await bookipiGraphql({
    query: DEAL_BOARDS_QUERY,
    variables: { id },
    ...companyId ? { companyId } : {}
  });
  const company = data?.companiesOne;
  if (!company) throw new Error("No company found for this sign-in.");
  const records = company.projectPipelineSettings?.boards ?? [];
  const isDefault = (record) => Boolean(record.isDefault) || String(record._id) === id;
  const defaultName = records.find(isDefault)?.name;
  return { boards: records.filter((record) => !isDefault(record)).map(board), ...defaultName ? { defaultName } : {} };
}
async function getDealBoards(companyId) {
  return (await readDealBoards(companyId)).boards;
}
async function requireDealBoard(nameOrId, companyId) {
  const boards = await getDealBoards(companyId);
  const found = boards.find((one) => one.id === nameOrId.trim()) ?? boards.find((one) => sameName(one.name, nameOrId));
  if (found) return found;
  throw new ValidationError(
    boards.length ? `No deal board named '${nameOrId}'. This company's added boards: ${boards.map((one) => one.name).join(", ")}. Leave --board out for the default board.` : `No deal board named '${nameOrId}': this company has only its default board. Leave --board out, or add one with \`bookipi deal board set\`.`
  );
}
function requireBoardStage(board2, key) {
  if (key !== void 0 && board2.stages.some((stage) => stage.key === key)) return;
  const stages = board2.stages.map((stage) => `${stage.key} (${stage.label})`).join(", ");
  throw new ValidationError(`'${key}' is not a stage of the board '${board2.name}'. Its stages: ${stages}.`);
}
function newBoardStages(requested) {
  const keys = requested.map((s) => s.key);
  const duplicate = keys.find((k, i) => keys.indexOf(k) !== i);
  if (duplicate) throw new ValidationError(`Stage '${duplicate}' is given twice.`);
  const taken = new Set(requested.map((spec) => spec.color));
  return requested.map((spec) => {
    if (!NEW_KEY.test(spec.key)) throw new ValidationError(`Stage key '${spec.key}' should be lowercase letters, digits, _ or -, e.g. site_visit.`);
    if (spec.color !== void 0 && !COLOR.test(spec.color)) throw new ValidationError(`'${spec.color}' is not a colour. Give it as #rrggbb.`);
    let color = spec.color;
    if (!color) {
      color = STAGE_COLORS.find((c) => !taken.has(c)) ?? STAGE_COLORS[0];
      taken.add(color);
    }
    return { key: spec.key, label: spec.label, color, isExpanded: true };
  });
}
function planDealBoard(boards, name, requested, defaultName) {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > MAX_BOARD_NAME_LENGTH) throw new ValidationError(`A board's name is 1 to ${MAX_BOARD_NAME_LENGTH} characters.`);
  if (defaultName && sameName(defaultName, trimmed)) {
    throw new ValidationError(`'${trimmed}' is the default board's name. Change the default board with \`bookipi deal stages set\`, or give this board another name.`);
  }
  if (!requested.length) throw new ValidationError("Give the whole board, one --stage per stage, in order.");
  if (requested.length > MAX_BOARD_STAGES) throw new ValidationError(`A board can have at most ${MAX_BOARD_STAGES} stages; this gives ${requested.length}.`);
  const existing = boards.find((one) => sameName(one.name, trimmed));
  if (existing) {
    const plan = planDealStages(existing.stages, requested, MAX_BOARD_STAGES);
    return { name: existing.name, existing, stages: plan.stages, removed: plan.removed };
  }
  if (boards.length >= MAX_BOARDS) throw new ValidationError(`A company can have at most ${MAX_BOARDS} added boards.`);
  return { name: trimmed, stages: newBoardStages(requested), removed: [] };
}
function describeDealBoardPlan(plan) {
  const stages = plan.stages.map((s) => `${s.label} (${s.key})`).join(", ");
  if (!plan.existing) return `Adds the board '${plan.name}' with the stages ${stages}. The default board and its deals are not changed.`;
  return [
    `Changes the board '${plan.name}' to the stages ${stages}.`,
    plan.removed.length ? `Removes ${plan.removed.map((s) => s.label).join(", ")}; deals on ${plan.removed.length === 1 ? "it" : "them"} move to ${plan.stages[0].label}.` : ""
  ].filter(Boolean).join(" ");
}
async function saveDealBoard(plan) {
  const data = plan.existing ? await bookipiGraphql({ query: DEAL_BOARD_UPDATE_MUTATION, variables: { boardId: plan.existing.id, status: plan.stages } }) : await bookipiGraphql({ query: DEAL_BOARD_CREATE_MUTATION, variables: { name: plan.name, status: plan.stages } });
  const saved = plan.existing ? data?.projectPipelinesUpdateBoard : data?.projectPipelinesCreateBoard;
  if (!saved) throw new Error("Bookipi did not return the board.");
  return board(saved);
}

export {
  mcpClientProps,
  mcpCapabilityProps,
  hashEmail,
  isInternalUser,
  envFlagOn,
  markMcpSurface,
  track,
  toolCallShape,
  invocationShape,
  estTokens,
  beginCommand,
  commandCompleted,
  installDetected,
  loginCompleted,
  ValidationError,
  formatError,
  emitError,
  failWith,
  requireCompanyId,
  requireCompanyRenderContext,
  getCompanyRenderContext,
  BUSINESS_TYPES,
  getCompanyDetails,
  ADDRESS_PARTS,
  companyChangesRecord,
  updateCompanyRecord,
  updateCompany,
  readDealBoards,
  getDealBoards,
  requireDealBoard,
  requireBoardStage,
  planDealBoard,
  describeDealBoardPlan,
  saveDealBoard,
  DEFAULT_DEAL_STAGES,
  isClosedStage,
  isWonStage,
  getDealStages,
  requireDealStage,
  parseStageSpec,
  planDealStages,
  describeDealStagesPlan,
  setDealStages
};
