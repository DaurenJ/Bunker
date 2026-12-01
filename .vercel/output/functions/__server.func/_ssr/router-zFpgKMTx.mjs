import { o as __toESM, r as __exportAll } from "../_runtime.mjs";
import { K as require_react, _ as createFileRoute, b as require_jsx_runtime, d as Scripts, f as HeadContent, g as lazyRouteComponent, h as Outlet, m as createRouter, v as createRootRoute, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as TriangleAlert } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-zFpgKMTx.js
var router_zFpgKMTx_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var styles_default = "/assets/styles-YAj6WwVJ.css";
var APP_NAME = "i";
var Route$2 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
			},
			{ title: APP_NAME },
			{
				name: "theme-color",
				content: "#100e0c"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-title",
				content: APP_NAME
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "black-translucent"
			},
			{
				name: "description",
				content: "i. Круглый робот зачищает арену от зомби."
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/manifest.json"
			},
			{
				rel: "apple-touch-icon",
				href: "/icons/icon-180.png"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "ru",
		className: "antialiased",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", {
			className: "bg-bg text-fg overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
			]
		})]
	})
});
var $$splitComponentImporter = () => import("./routes-6VFrpGGZ.mjs");
var Route$1 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var _0002_mp_default = "create table if not exists mp_room (\n  code text primary key,\n  host_sid text not null,\n  started int not null default 0,\n  snap jsonb,\n  updated timestamptz not null default now()\n);\n\ncreate table if not exists mp_member (\n  sid text primary key,\n  code text not null,\n  slot int not null,\n  mx double precision not null default 0,\n  my double precision not null default 0,\n  dodge int not null default 0,\n  cursor bigint not null default 0,\n  seen timestamptz not null default now()\n);\n\ncreate index if not exists mp_member_code on mp_member (code);\n\ncreate table if not exists mp_evt (\n  id bigserial primary key,\n  code text not null,\n  sid text not null,\n  body jsonb not null\n);\n\ncreate index if not exists mp_evt_inbox on mp_evt (sid, id);\n";
var _0003_mp_color_default = "alter table mp_member add column if not exists color int not null default 0;\n";
var _0004_mp_away_default = "alter table mp_member add column if not exists away int not null default 0;\n";
var _0005_mp_run_default = "alter table mp_room add column if not exists run int not null default 0;\n";
/**
* Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
* (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
*
* Applied files are keyed by BASENAME, so the same file applies once no matter
* which directory it is globbed from. That is what makes the auth schema safe to
* copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
* a database that already has `0001_auth.sql` will not re-run it.
*
* Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
* out of scope for both until it is copied up.
*/
/**
* The `_migrations` key for a migration path (or bare filename).
* @param {string} path
* @returns {string}
*/
function migrationName(path) {
	return path.split("/").pop() ?? path;
}
/**
* @param {string} path
* @returns {boolean}
*/
function isMigrationFile(path) {
	return path.endsWith(".sql");
}
/**
* Migrations in `paths` that are not yet in `applied`, in apply order.
* Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
* @param {Iterable<string>} paths
* @param {Iterable<string>} applied
* @returns {Array<{ name: string, path: string }>}
*/
function pendingMigrations(paths, applied) {
	const done = new Set(applied);
	return [...paths].filter(isMigrationFile).map((path) => ({
		name: migrationName(path),
		path
	})).sort((a, b) => a.name.localeCompare(b.name)).filter(({ name }) => !done.has(name));
}
var rawDatabaseUrl = typeof process !== "undefined" ? process.env.DATABASE_URL : void 0;
var databaseUrl = rawDatabaseUrl && rawDatabaseUrl.trim() ? rawDatabaseUrl : void 0;
/**
* Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
* sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
* the app has a working database even with nothing configured — the live preview
* included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
*/
var dbSource = databaseUrl ? "neon" : "pglite";
/**
* Init state lives on globalThis as promises: dev HMR creates new instances of
* this module, and two instances racing module-level state would open a second
* pool or run two concurrent PGLite migration passes (whose duplicate
* `_migrations` insert rejects — and would get memoized, poisoning every later
* `getSql()`). A failed init clears its slot so the next call retries.
*/
var globalRef$1 = globalThis;
/**
* Result-type parity: Postgres sends every value as text plus a type OID — the
* JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
* int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
* JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
* production return identical, JSON-safe shapes:
*   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
*                                   `::text` if you ever need huge integers)
*   date                         -> 'YYYY-MM-DD' string
*   interval                     -> Postgres interval text
* numeric already comes back as a string on both (arbitrary precision).
*/
var OID_INT8 = 20;
var OID_DATE = 1082;
var OID_INTERVAL = 1186;
var identity = (v) => v;
/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run) {
	const sql = (async (strings, ...values) => {
		let text = strings[0];
		for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
		return run(text, values);
	});
	sql.query = (text, params = []) => run(text, params);
	return sql;
}
function createNeonSql() {
	globalRef$1.__pgSqlPromise__ ??= (async () => {
		const { Pool, types } = await import("../_libs/pg.mjs").then((n) => n.t);
		types.setTypeParser(OID_INT8, Number);
		types.setTypeParser(OID_DATE, identity);
		types.setTypeParser(OID_INTERVAL, identity);
		const pool = new Pool({ connectionString: databaseUrl });
		return toSql(async (text, params) => {
			return (await pool.query(text, params)).rows;
		});
	})().catch((err) => {
		globalRef$1.__pgSqlPromise__ = void 0;
		throw err;
	});
	return globalRef$1.__pgSqlPromise__;
}
async function createPgliteSql() {
	globalRef$1.__pgliteInstance__ ??= (async () => {
		const { PGlite } = await import("../_libs/electric-sql__pglite.mjs").then((n) => n.t);
		const pg = new PGlite({ parsers: {
			[OID_INT8]: Number,
			[OID_DATE]: identity,
			[OID_INTERVAL]: identity
		} });
		await pg.waitReady;
		await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
		return pg;
	})().catch((err) => {
		globalRef$1.__pgliteInstance__ = void 0;
		throw err;
	});
	const pg = await globalRef$1.__pgliteInstance__;
	const migrate = async () => {
		const migrations = /* #__PURE__ */ Object.assign({
			"/migrations/0002_mp.sql": _0002_mp_default,
			"/migrations/0003_mp_color.sql": _0003_mp_color_default,
			"/migrations/0004_mp_away.sql": _0004_mp_away_default,
			"/migrations/0005_mp_run.sql": _0005_mp_run_default
		});
		const done = (await pg.query("select name from _migrations")).rows.map((r) => r.name);
		for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) await pg.transaction(async (tx) => {
			await tx.exec(migrations[path]);
			await tx.query("insert into _migrations (name) values ($1)", [name]);
		});
	};
	const pass = (globalRef$1.__pgliteMigrateChain__ ?? Promise.resolve()).catch(() => void 0).then(migrate);
	globalRef$1.__pgliteMigrateChain__ = pass;
	await pass;
	return toSql(async (text, params) => {
		return (await pg.query(text, params)).rows;
	});
}
var sqlPromise = null;
async function createSql() {
	if (typeof window !== "undefined") throw new Error("@/lib/db is server-only — call getSql() from a createServerFn handler or a server route loader, never from client code.");
	return dbSource === "neon" ? createNeonSql() : createPgliteSql();
}
/**
* Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
* otherwise the local PGLite fallback. Memoized — safe to call per request.
*
* Schema comes from `migrations/*.sql`, auto-applied before the first query on
* both backends — define tables there, never inline in server functions.
*/
function getSql() {
	sqlPromise ??= createSql().catch((err) => {
		sqlPromise = null;
		throw err;
	});
	return sqlPromise;
}
/**
* Finish DB bootstrap before the server handles traffic.
*
* - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
*   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
* - **Neon**: no-op (pool is created lazily on first query).
*
* Vite `configureServer` awaits this at dev startup; production imports of this
* module kick it off immediately (see bottom of file).
*/
function ensureDbReady() {
	if (dbSource !== "pglite") return Promise.resolve();
	return getSql().then(() => void 0);
}
var globalBoot = globalThis;
if (typeof window === "undefined" && dbSource === "pglite") globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
	globalBoot.__pgBootstrapPromise__ = void 0;
	console.error("[db] PGLite bootstrap failed:", err);
	throw err;
});
var CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var globalRef = globalThis;
function ensureSchema(sql) {
	globalRef.__mpSchema ??= (async () => {
		await sql.query(`CREATE TABLE IF NOT EXISTS mp_room (
         code TEXT PRIMARY KEY,
         host_sid TEXT NOT NULL,
         started INT NOT NULL DEFAULT 0,
         snap JSONB,
         updated TIMESTAMPTZ NOT NULL DEFAULT now()
       )`);
		await sql.query(`CREATE TABLE IF NOT EXISTS mp_member (
         sid TEXT PRIMARY KEY,
         code TEXT NOT NULL,
         slot INT NOT NULL,
         mx DOUBLE PRECISION NOT NULL DEFAULT 0,
         my DOUBLE PRECISION NOT NULL DEFAULT 0,
         dodge INT NOT NULL DEFAULT 0,
         cursor BIGINT NOT NULL DEFAULT 0,
         seen TIMESTAMPTZ NOT NULL DEFAULT now()
       )`);
		await sql.query(`CREATE TABLE IF NOT EXISTS mp_evt (
         id BIGSERIAL PRIMARY KEY,
         code TEXT NOT NULL,
         sid TEXT NOT NULL,
         body JSONB NOT NULL
       )`);
		await sql.query(`CREATE INDEX IF NOT EXISTS mp_evt_inbox ON mp_evt (sid, id)`);
		await sql.query(`CREATE INDEX IF NOT EXISTS mp_member_code ON mp_member (code)`);
		await sql.query(`ALTER TABLE mp_member ADD COLUMN IF NOT EXISTS color INT NOT NULL DEFAULT 0`);
	})().catch((err) => {
		globalRef.__mpSchema = void 0;
		throw err;
	});
	return globalRef.__mpSchema;
}
async function ensureColor(sql) {
	await ensureSchema(sql);
	globalRef.__mpColor ??= sql.query(`ALTER TABLE mp_member ADD COLUMN IF NOT EXISTS color INT NOT NULL DEFAULT 0`).then(() => void 0).catch((err) => {
		globalRef.__mpColor = void 0;
		throw err;
	});
	await globalRef.__mpColor;
}
async function ensureAway(sql) {
	await ensureColor(sql);
	globalRef.__mpAway ??= sql.query(`ALTER TABLE mp_member ADD COLUMN IF NOT EXISTS away INT NOT NULL DEFAULT 0`).then(() => void 0).catch((err) => {
		globalRef.__mpAway = void 0;
		throw err;
	});
	await globalRef.__mpAway;
}
async function ensurePos(sql) {
	await ensureAway(sql);
	globalRef.__mpPos ??= sql.query(`ALTER TABLE mp_member
         ADD COLUMN IF NOT EXISTS px DOUBLE PRECISION NOT NULL DEFAULT 0,
         ADD COLUMN IF NOT EXISTS py DOUBLE PRECISION NOT NULL DEFAULT 0,
         ADD COLUMN IF NOT EXISTS pvx DOUBLE PRECISION NOT NULL DEFAULT 0,
         ADD COLUMN IF NOT EXISTS pvy DOUBLE PRECISION NOT NULL DEFAULT 0,
         ADD COLUMN IF NOT EXISTS hasp INT NOT NULL DEFAULT 0`).then(() => void 0).catch((err) => {
		globalRef.__mpPos = void 0;
		throw err;
	});
	await globalRef.__mpPos;
	globalRef.__mpRun ??= sql.query(`ALTER TABLE mp_room ADD COLUMN IF NOT EXISTS run INT NOT NULL DEFAULT 0`).then(() => void 0).catch((err) => {
		globalRef.__mpRun = void 0;
		throw err;
	});
	await globalRef.__mpRun;
}
function makeCode() {
	let s = "";
	for (let i = 0; i < 4; i++) s += CODE[Math.floor(Math.random() * 32)];
	return s;
}
function asMsg(body) {
	if (!body) return null;
	if (typeof body === "string") try {
		return JSON.parse(body);
	} catch {
		return null;
	}
	return body;
}
async function members(sql, code) {
	return sql.query(`SELECT sid, slot, color FROM mp_member WHERE code = $1 ORDER BY slot`, [code]);
}
function freeColor(list) {
	const used = new Set(list.map((m) => Number(m.color)));
	for (let i = 0; i < 4; i++) if (!used.has(i)) return i;
	return 0;
}
async function tell(sql, code) {
	const list = await members(sql, code);
	const used = /* @__PURE__ */ new Set();
	for (const m of list) {
		let color = Number(m.color);
		if (color < 0 || color > 3 || used.has(color)) {
			color = 0;
			while (used.has(color)) color += 1;
			m.color = color;
			await sql.query(`UPDATE mp_member SET color = $2 WHERE sid = $1`, [m.sid, color]);
		}
		used.add(Number(m.color));
	}
	const slots = list.map((m) => Number(m.slot));
	const colors = list.map((m) => Number(m.color));
	for (const m of list) {
		const body = {
			t: "room",
			code,
			slot: Number(m.slot),
			n: list.length,
			max: 4,
			host: Number(m.slot) === 0 ? 1 : 0,
			slots,
			colors
		};
		await sql.query(`INSERT INTO mp_evt (code, sid, body) VALUES ($1, $2, $3::jsonb)`, [
			code,
			m.sid,
			JSON.stringify(body)
		]);
	}
}
async function fan(sql, code, body, except = "") {
	const list = await members(sql, code);
	for (const m of list) {
		if (m.sid === except) continue;
		await sql.query(`INSERT INTO mp_evt (code, sid, body) VALUES ($1, $2, $3::jsonb)`, [
			code,
			m.sid,
			JSON.stringify(body)
		]);
	}
}
async function drain(sql, sid) {
	const row = (await sql.query(`SELECT cursor, code FROM mp_member WHERE sid = $1`, [sid]))[0];
	if (!row) return [];
	const cursor = Number(row.cursor) || 0;
	const rows = await sql.query(`SELECT id, body FROM mp_evt WHERE sid = $1 AND id > $2 ORDER BY id LIMIT 30`, [sid, cursor]);
	if (rows.length) await sql.query(`UPDATE mp_member SET cursor = $2, seen = now() WHERE sid = $1`, [sid, Number(rows[rows.length - 1].id)]);
	else await sql.query(`UPDATE mp_member SET seen = now() WHERE sid = $1`, [sid]);
	return rows.map((r) => asMsg(r.body)).filter((m) => !!m);
}
async function prune(sql) {
	const stale = await sql.query(`SELECT sid, code, slot, away FROM mp_member WHERE seen < now() - make_interval(secs => 12)`);
	for (const m of stale) {
		const room = (await sql.query(`SELECT started FROM mp_room WHERE code = $1`, [m.code]))[0];
		if (room && Number(room.started) === 1) {
			if (Number(m.away) === 1) continue;
			await sql.query(`UPDATE mp_member SET away = 1 WHERE sid = $1`, [m.sid]);
			await fan(sql, m.code, {
				t: "away",
				slot: Number(m.slot)
			});
			continue;
		}
		await sql.query(`DELETE FROM mp_member WHERE sid = $1`, [m.sid]);
		if (!room) continue;
		await tell(sql, m.code);
	}
	await sql.query(`DELETE FROM mp_room WHERE updated < now() - make_interval(secs => 7200)
       AND code NOT IN (SELECT code FROM mp_member)`);
}
function json(body, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"content-type": "application/json",
			"cache-control": "no-store"
		}
	});
}
function asList(value) {
	if (Array.isArray(value)) return value;
	if (typeof value === "string") try {
		const parsed = JSON.parse(value);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
	return [];
}
async function fastExchange(sql, sid, stick, snap, since) {
	const raw = snap ? JSON.stringify(snap) : "{}";
	const write = snap && raw.length < 12e4 ? 1 : 0;
	const row = (await sql.query(`WITH prev AS (
       SELECT code, slot, away, cursor FROM mp_member WHERE sid = $1
     ),
     upd AS (
       UPDATE mp_member
          SET mx = $2, my = $3,
              dodge = CASE WHEN $4 > 0 THEN $4 ELSE dodge END,
              px = $5, py = $6, pvx = $7, pvy = $8, hasp = 1,
              away = 0, seen = now()
        WHERE sid = $1
        RETURNING code, slot, cursor
     ),
     held AS (
       SELECT CASE
                WHEN (SELECT slot FROM upd) <> 0 THEN '[]'::json
                ELSE (
                  SELECT COALESCE(json_agg(json_build_object(
                    'slot', slot, 'x', mx, 'y', my, 'd', dodge,
                    'px', px, 'py', py, 'vx', pvx, 'vy', pvy, 'has', hasp
                  )), '[]'::json)
                    FROM mp_member
                   WHERE code = (SELECT code FROM upd) AND sid <> $1
                )
              END AS pads
     ),
     back AS (
       INSERT INTO mp_evt (code, sid, body)
       SELECT p.code, m.sid, jsonb_build_object('t', 'back', 'slot', p.slot)
         FROM prev p
         JOIN mp_member m ON m.code = p.code AND m.sid <> $1
        WHERE p.away = 1
       RETURNING id
     ),
     snapset AS (
       UPDATE mp_room r
          SET snap = $10::jsonb, updated = now()
         FROM upd
        WHERE $9::int = 1 AND upd.slot = 0 AND r.code = upd.code AND r.host_sid = $1
       RETURNING r.code
     ),
     ev AS (
       SELECT e.id, e.body
         FROM mp_evt e
         JOIN upd ON true
        WHERE e.sid = $1 AND e.id > upd.cursor
        ORDER BY e.id
        LIMIT 30
     ),
     wipe AS (
       UPDATE mp_member m
          SET dodge = 0
         FROM upd
        WHERE upd.slot = 0 AND m.code = upd.code AND m.sid <> $1 AND m.dodge <> 0
       RETURNING m.sid
     )
     SELECT upd.slot AS slot,
            (SELECT started FROM mp_room r WHERE r.code = upd.code) AS started,
            CASE
              WHEN upd.slot = 0 THEN NULL
              ELSE (
                SELECT r.snap FROM mp_room r
                 WHERE r.code = upd.code
                   AND COALESCE((r.snap->>'seq')::int, 0) > $11
              )
            END AS snap,
            (SELECT COALESCE(json_agg(json_build_object('id', q.id, 'body', q.body) ORDER BY q.id), '[]'::json)
               FROM (SELECT id, body FROM ev) q) AS evts,
            (SELECT pads FROM held) AS pads,
            (SELECT count(*) FROM snapset) AS wrote,
            (SELECT count(*) FROM wipe) AS wiped,
            (SELECT count(*) FROM back) AS backs
       FROM upd`, [
		sid,
		Number(stick.x) || 0,
		Number(stick.y) || 0,
		Math.max(0, Math.min(7, Number(stick.d) || 0)),
		Number(stick.px) || 0,
		Number(stick.py) || 0,
		Number(stick.vx) || 0,
		Number(stick.vy) || 0,
		write,
		write ? raw : "{}",
		since
	]))[0];
	if (!row) return {
		msgs: [],
		pads: []
	};
	const msgs = [];
	let lastId = 0;
	for (const item of asList(row.evts)) {
		if (!item || typeof item !== "object") continue;
		const packed = item;
		lastId = Math.max(lastId, Number(packed.id) || 0);
		const msg = asMsg(packed.body);
		if (msg) msgs.push(msg);
	}
	if (lastId > 0) await sql.query(`UPDATE mp_member SET cursor = GREATEST(cursor, $2) WHERE sid = $1`, [sid, lastId]);
	if (Number(row.slot) !== 0 && Number(row.started) === 1 && row.snap) {
		let snapBody = row.snap;
		if (typeof snapBody === "string") try {
			snapBody = JSON.parse(snapBody);
		} catch {
			snapBody = null;
		}
		if (snapBody && typeof snapBody === "object") msgs.push({
			t: "snap",
			snap: snapBody
		});
	}
	return {
		msgs,
		pads: asList(row.pads).flatMap((item) => {
			if (!item || typeof item !== "object") return [];
			const p = item;
			return [{
				slot: Number(p.slot) || 0,
				x: Number(p.x) || 0,
				y: Number(p.y) || 0,
				d: Math.max(0, Math.min(7, Number(p.d) || 0)),
				px: Number(p.px) || 0,
				py: Number(p.py) || 0,
				vx: Number(p.vx) || 0,
				vy: Number(p.vy) || 0,
				has: Number(p.has) ? 1 : 0
			}];
		})
	};
}
async function handleMp(request) {
	if (request.method !== "POST") return json({ msgs: [] }, 405);
	let payload;
	try {
		payload = await request.json();
	} catch {
		return json({ msgs: [{
			t: "no",
			reason: "offline"
		}] });
	}
	const sid = String(payload.sid ?? "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
	if (!sid) return json({ msgs: [] });
	const msg = payload.msg;
	const since = Number(payload.since) || 0;
	try {
		const sql = await getSql();
		await ensurePos(sql);
		const stick = payload.pad;
		if (stick && (msg?.t === "pad" || msg?.t === "snap")) return json(await fastExchange(sql, sid, stick, msg.t === "snap" && msg.snap ? msg.snap : null, since));
		if (!(msg?.t === "pad" || msg?.t === "snap") && Date.now() - (globalRef.__mpPruneAt ?? 0) > 2e4) {
			globalRef.__mpPruneAt = Date.now();
			try {
				await prune(sql);
			} catch (err) {
				console.error("[mp] prune", err);
			}
		}
		const msgs = [];
		if (stick && msg?.t !== "create" && msg?.t !== "join" && msg?.t !== "leave") await sql.query(`UPDATE mp_member
            SET mx = $2, my = $3,
                dodge = CASE WHEN $4 > 0 THEN $4 ELSE dodge END,
                px = $5, py = $6, pvx = $7, pvy = $8, hasp = 1, seen = now()
          WHERE sid = $1`, [
			sid,
			Number(stick.x) || 0,
			Number(stick.y) || 0,
			Math.max(0, Math.min(7, Number(stick.d) || 0)),
			Number(stick.px) || 0,
			Number(stick.py) || 0,
			Number(stick.vx) || 0,
			Number(stick.vy) || 0
		]);
		if (msg?.t === "create") {
			await sql.query(`DELETE FROM mp_member WHERE sid = $1`, [sid]);
			let code = makeCode();
			for (let n = 0; n < 6; n++) {
				if (!(await sql.query(`SELECT code FROM mp_room WHERE code = $1`, [code])).length) break;
				code = makeCode();
			}
			await sql.query(`INSERT INTO mp_room (code, host_sid) VALUES ($1, $2)`, [code, sid]);
			await sql.query(`INSERT INTO mp_member (sid, code, slot, color) VALUES ($1, $2, 0, 0)`, [sid, code]);
			await tell(sql, code);
		} else if (msg?.t === "join") {
			const code = String(msg.code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
			const room = (await sql.query(`SELECT started, run FROM mp_room WHERE code = $1`, [code]))[0];
			if (!room) msgs.push({
				t: "no",
				reason: "missing"
			});
			else if (Number(room.started) === 1) {
				const mine = (await sql.query(`SELECT slot FROM mp_member WHERE sid = $1 AND code = $2`, [sid, code]))[0];
				let slot = mine ? Number(mine.slot) : -1;
				if (!mine) {
					const ghost = (await sql.query(`SELECT sid, slot FROM mp_member WHERE code = $1 AND away = 1 ORDER BY slot LIMIT 1`, [code]))[0];
					if (!ghost) msgs.push({
						t: "no",
						reason: "closed"
					});
					else {
						slot = Number(ghost.slot);
						await sql.query(`UPDATE mp_member SET sid = $1, away = 0, seen = now() WHERE sid = $2`, [sid, ghost.sid]);
						if (slot === 0) await sql.query(`UPDATE mp_room SET host_sid = $1 WHERE code = $2`, [sid, code]);
					}
				} else await sql.query(`UPDATE mp_member SET away = 0, seen = now() WHERE sid = $1`, [sid]);
				if (slot >= 0) {
					await fan(sql, code, {
						t: "back",
						slot
					});
					await tell(sql, code);
					await sql.query(`INSERT INTO mp_evt (code, sid, body) VALUES ($1, $2, $3::jsonb)`, [
						code,
						sid,
						JSON.stringify({
							t: "go",
							run: Number(room.run) || 0
						})
					]);
				}
			} else {
				const list = await members(sql, code);
				if (list.length >= 4) msgs.push({
					t: "no",
					reason: "full"
				});
				else {
					await sql.query(`DELETE FROM mp_member WHERE sid = $1`, [sid]);
					const taken = new Set(list.map((m) => Number(m.slot)));
					let slot = 1;
					while (taken.has(slot)) slot += 1;
					const color = freeColor(list);
					await sql.query(`INSERT INTO mp_member (sid, code, slot, color) VALUES ($1, $2, $3, $4)`, [
						sid,
						code,
						slot,
						color
					]);
					await sql.query(`UPDATE mp_room SET updated = now() WHERE code = $1`, [code]);
					await tell(sql, code);
				}
			}
		} else if (msg?.t === "leave") {
			const mine = (await sql.query(`SELECT code, slot FROM mp_member WHERE sid = $1`, [sid]))[0];
			if (mine) {
				const room = (await sql.query(`SELECT started FROM mp_room WHERE code = $1`, [mine.code]))[0];
				if (room && Number(room.started) === 1) {
					await sql.query(`UPDATE mp_member SET away = 1 WHERE sid = $1`, [sid]);
					await fan(sql, mine.code, {
						t: "away",
						slot: Number(mine.slot)
					});
				} else {
					await sql.query(`DELETE FROM mp_member WHERE sid = $1`, [sid]);
					if (!(await members(sql, mine.code)).length) await sql.query(`DELETE FROM mp_room WHERE code = $1`, [mine.code]);
					else await tell(sql, mine.code);
				}
			}
		} else if (msg && (msg.t === "start" || msg.t === "pad" || msg.t === "snap" || msg.t === "pick" || msg.t === "lv" || msg.t === "over" || msg.t === "color")) {
			const mine = (await sql.query(`SELECT code, slot, away FROM mp_member WHERE sid = $1`, [sid]))[0];
			if (mine && Number(mine.away) === 1) {
				await sql.query(`UPDATE mp_member SET away = 0 WHERE sid = $1`, [sid]);
				await fan(sql, mine.code, {
					t: "back",
					slot: Number(mine.slot)
				});
			}
			if (mine && msg.t === "start") {
				const list = await members(sql, mine.code);
				if (Number(mine.slot) !== 0) msgs.push({
					t: "no",
					reason: "need2"
				});
				else if (list.length < 2) msgs.push({
					t: "no",
					reason: "need2"
				});
				else {
					const started = await sql.query(`UPDATE mp_room SET started = 1, snap = NULL, run = run + 1, updated = now() WHERE code = $1 RETURNING run`, [mine.code]);
					await fan(sql, mine.code, {
						t: "go",
						run: Number(started[0]?.run) || 1,
						fresh: 1
					});
				}
			} else if (mine && msg.t === "color") {
				const want = Math.max(0, Math.min(3, msg.i | 0));
				const room = (await sql.query(`SELECT started FROM mp_room WHERE code = $1`, [mine.code]))[0];
				const taken = (await members(sql, mine.code)).some((m) => m.sid !== sid && Number(m.color) === want);
				if (!room || Number(room.started) === 1 || taken) msgs.push({
					t: "no",
					reason: "taken"
				});
				else {
					await sql.query(`UPDATE mp_member SET color = $2 WHERE sid = $1`, [sid, want]);
					await tell(sql, mine.code);
				}
			} else if (mine && msg.t === "pad" && !stick) await sql.query(`UPDATE mp_member SET mx = $2, my = $3, dodge = CASE WHEN $4 > 0 THEN $4 ELSE dodge END, seen = now() WHERE sid = $1`, [
				sid,
				Number(msg.x) || 0,
				Number(msg.y) || 0,
				Number(msg.d) | 0
			]);
			else if (mine && msg.t === "snap" && Number(mine.slot) === 0) {
				const raw = JSON.stringify(msg.snap);
				if (raw.length < 12e4) await sql.query(`UPDATE mp_room SET snap = $2::jsonb, updated = now() WHERE code = $1 AND host_sid = $3`, [
					mine.code,
					raw,
					sid
				]);
			} else if (mine && msg.t === "pick") {
				const host = (await sql.query(`SELECT host_sid FROM mp_room WHERE code = $1`, [mine.code]))[0];
				if (host) await sql.query(`INSERT INTO mp_evt (code, sid, body) VALUES ($1, $2, $3::jsonb)`, [
					mine.code,
					host.host_sid,
					JSON.stringify({
						t: "pick",
						i: msg.i,
						slot: Number(mine.slot)
					})
				]);
			} else if (mine && msg.t === "lv" && Number(mine.slot) === 0) {
				const who = (await members(sql, mine.code)).find((m) => Number(m.slot) === msg.slot);
				if (who && who.sid !== sid) await sql.query(`INSERT INTO mp_evt (code, sid, body) VALUES ($1, $2, $3::jsonb)`, [
					mine.code,
					who.sid,
					JSON.stringify(msg)
				]);
			} else if (mine && msg.t === "over" && Number(mine.slot) === 0) await fan(sql, mine.code, msg, sid);
		}
		msgs.push(...await drain(sql, sid));
		let pads = [];
		const mine = (await sql.query(`SELECT code, slot FROM mp_member WHERE sid = $1`, [sid]))[0];
		if (mine && Number(mine.slot) === 0) {
			pads = (await sql.query(`SELECT slot, mx, my, dodge, px, py, pvx, pvy, hasp FROM mp_member WHERE code = $1 AND sid <> $2`, [mine.code, sid])).map((r) => ({
				slot: Number(r.slot),
				x: Number(r.mx) || 0,
				y: Number(r.my) || 0,
				d: Number(r.dodge) | 0,
				px: Number(r.px) || 0,
				py: Number(r.py) || 0,
				vx: Number(r.pvx) || 0,
				vy: Number(r.pvy) || 0,
				has: Number(r.hasp) ? 1 : 0
			}));
			await sql.query(`UPDATE mp_member SET dodge = 0 WHERE code = $1 AND sid <> $2`, [mine.code, sid]);
		} else if (mine) {
			const room = (await sql.query(`SELECT started, snap FROM mp_room WHERE code = $1`, [mine.code]))[0];
			if (room && Number(room.started) === 1 && room.snap) {
				let snap = room.snap;
				if (typeof snap === "string") try {
					snap = JSON.parse(snap);
				} catch {
					snap = null;
				}
				const seq = snap && typeof snap === "object" ? Number(snap.seq) || 0 : 0;
				if (snap && typeof snap === "object" && seq > since) msgs.push({
					t: "snap",
					snap
				});
			}
		}
		return json({
			msgs,
			pads
		});
	} catch (err) {
		console.error("[mp]", err);
		return json({ msgs: [{
			t: "no",
			reason: "offline"
		}] });
	}
}
var handle = ({ request }) => handleMp(request);
var Route = createFileRoute("/api/mp")({ server: { handlers: { POST: handle } } });
var rootRouteChildren = {
	IndexRoute: Route$1.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$2
	}),
	ApiMpRoute: Route.update({
		id: "/api/mp",
		path: "/api/mp",
		getParentRoute: () => Route$2
	})
};
var routeTree = Route$2._addFileChildren(rootRouteChildren)._addFileTypes();
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { getRouter, router_zFpgKMTx_exports as t };
