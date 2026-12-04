import { env } from "$env/dynamic/public";
import * as Sentry from "@sentry/sveltekit";

const dsn = env.PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: env.PUBLIC_SENTRY_ENVIRONMENT ?? "production",
  tracesSampleRate: 0.1,
});

/** Reports uncaught client-side errors to Sentry. */
export const handleError = Sentry.handleErrorWithSentry();

/**
 * A deploy removes the old build's chunk files. A tab still on the old build then fails to load
 * a chunk or stylesheet, so reload it once to pick up the new build.
 */
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  try {
    if (sessionStorage.getItem("preload-reloaded")) return;
    sessionStorage.setItem("preload-reloaded", "1");
  } catch {
    return;
  }
  window.location.reload();
});
