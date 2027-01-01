export const STOAT_HOST = "stoat.chat";
const STOAT_API = "https://api.stoat.chat";

/** App `stoat.json` endpoint format */
export interface AppConfig {
  api: string;
}

/**
 * Fetch env var by name, optionally only when in dev mode.
 * Also prevents compiler from optimizing out injected strings in Docker
 */
const getEnv = (name: string, devOnly?: boolean) =>
  !devOnly || import.meta.env.DEV
    ? (import.meta.env[name] as string)
    : undefined;

const INJECTED_HOST = getEnv("VITE_DEV_HOST", true) || getEnv("VITE_HOST");
const inBrowser = typeof window !== "undefined";

/** If host is Stoat, normalize to STOAT_HOST, else return host */
export const normalizeHost = (host: string) =>
  [
    // historically...
    "api.revolt.chat",
    "beta.revolt.chat",
    "revolt.chat",
    // ... and now:
    "api.stoat.chat",
    "beta.stoat.chat",
  ].includes(host)
    ? STOAT_HOST
    : host;

const isStoatOfficialAPI = (api: string) =>
  [
    "https://api.revolt.chat",
    "https://api.stoat.chat",
    "https://stoat.chat/api",
    "https://beta.stoat.chat/api",
    "canary-api.stoat.chat",
  ].includes(api);

/**
 * A self-hosted build bakes one absolute default-domain URL into the bundle
 * at container start (see docker/inject.js). That's only correct when the
 * page is loaded from that exact domain - an operator can also mirror the
 * instance onto additional custom domains (Caddy proxies identical relative
 * routes on every one of them), and in that case every request needs to stay
 * on the domain the page actually loaded from instead of silently crossing
 * over to the original one. Deriving from window.location does that, and is
 * a no-op on the primary domain since the two already match there.
 */
const useSameOrigin = Boolean(INJECTED_HOST) && inBrowser;

const DEFAULT_HOST = useSameOrigin
  ? window.location.host
  : normalizeHost(INJECTED_HOST || STOAT_HOST);

const DEFAULT_API_URL =
  getEnv("VITE_DEV_API_URL", true) ||
  (useSameOrigin ? `${window.location.origin}/api` : getEnv("VITE_API_URL")) ||
  STOAT_API;

if (!isStoatOfficialAPI(DEFAULT_API_URL) && DEFAULT_HOST === STOAT_HOST)
  console.error("VITE_HOST required when VITE_API_URL is set!");

const wsOrigin = () =>
  (window.location.protocol === "https:" ? "wss:" : "ws:") +
  `//${window.location.host}`;

export default {
  /** Default instance (without the protocol) */
  DEFAULT_HOST,
  /** API URL of default instance */
  DEFAULT_API_URL,
  /** WS server override for development */
  DEV_WS_URL: useSameOrigin ? `${wsOrigin()}/ws` : getEnv("VITE_DEV_WS_URL"),
  /** Media server override for development */
  DEV_MEDIA_URL: useSameOrigin
    ? `${window.location.origin}/autumn`
    : getEnv("VITE_DEV_MEDIA_URL"),
  /** Proxy server override for development */
  DEV_PROXY_URL: useSameOrigin
    ? `${window.location.origin}/january`
    : getEnv("VITE_DEV_PROXY_URL"),
  /** Gifbox server origin override for development */
  DEV_GIFBOX_URL: useSameOrigin
    ? `${window.location.origin}/gifbox`
    : getEnv("VITE_DEV_GIFBOX_URL"),
  /**
   * Klipy API key for GIF search (replaces defunct Tenor/gifbox — the
   * self-hosted gifbox service itself still proxies Tenor internally, so it
   * broke the same day Tenor did; Klipy is fetched directly from the client
   * instead, no per-instance service or auth header needed).
   */
  KLIPY_API_KEY:
    getEnv("VITE_KLIPY_API_KEY") ??
    "qmoK3qkc7wWb4c3r3aNHd5Gs14O4yzuMEp53YVhvkxENcaceljH6VBNkd3dRldQl",
  /**
   * Gifbox API key for self-hosted instances
   */
  GIFBOX_API_KEY: getEnv("VITE_GIFBOX_API_KEY"),
  /**
   * RNNoise worklet CDN host location. Defaults to blank, which uses the url provided by the livekit-rnnoise-processor package.
   */
  RNNOISE_WORKLET_CDN_URL: getEnv("VITE_RNNOISE_WORKLET_CDN_URL"),
  /**
   * Session ID to set during development.
   */
  DEVELOPMENT_SESSION_ID: getEnv("VITE_SESSION_ID", true),
  /**
   * Token to set during development.
   */
  DEVELOPMENT_TOKEN: getEnv("VITE_TOKEN", true),
  /**
   * User ID to set during development.
   */
  DEVELOPMENT_USER_ID: getEnv("VITE_USER_ID", true),
};
