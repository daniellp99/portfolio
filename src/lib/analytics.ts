type PostHogClient = typeof import("posthog-js/dist/module.slim").default;

type QueuedCapture = {
  event: string;
  properties?: Record<string, unknown>;
};

let client: PostHogClient | null = null;
let loadPromise: Promise<PostHogClient | null> | null = null;
const queue: QueuedCapture[] = [];

function isProductionAnalyticsEnabled() {
  return (
    process.env.NODE_ENV === "production" &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN)
  );
}

function flushQueue(posthog: PostHogClient) {
  while (queue.length > 0) {
    const item = queue.shift();
    if (!item) break;
    posthog.capture(item.event, item.properties);
  }
}

async function loadPostHog(): Promise<PostHogClient | null> {
  if (!isProductionAnalyticsEnabled()) return null;
  if (client) return client;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const [{ default: posthog }, { ErrorTrackingExtensions }] =
      await Promise.all([
        import("posthog-js/dist/module.slim"),
        import("posthog-js/dist/extension-bundles"),
      ]);

    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
      api_host: "/ingest",
      ui_host: "https://us.posthog.com",
      defaults: "2026-01-30",
      capture_exceptions: true,
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      capture_dead_clicks: false,
      disable_session_recording: true,
      disable_surveys: true,
      advanced_disable_flags: true,
      __extensionClasses: {
        ...ErrorTrackingExtensions,
      },
    });

    client = posthog;
    flushQueue(posthog);
    return posthog;
  })().catch(() => {
    loadPromise = null;
    return null;
  });

  return loadPromise;
}

function scheduleIdle(work: () => void) {
  if (typeof window === "undefined") return;

  const run = () => {
    work();
  };

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 4000 });
    return;
  }

  window.setTimeout(run, 1500);
}

export function initPostHog() {
  if (typeof window === "undefined") return;
  if (!isProductionAnalyticsEnabled()) return;

  const start = () => {
    void loadPostHog();
  };

  if (document.readyState === "complete") {
    scheduleIdle(start);
    return;
  }

  window.addEventListener(
    "load",
    () => {
      scheduleIdle(start);
    },
    { once: true },
  );
}

export function capture(event: string, properties?: Record<string, unknown>) {
  if (!isProductionAnalyticsEnabled()) return;

  if (client) {
    client.capture(event, properties);
    return;
  }

  queue.push({ event, properties });
  void loadPostHog();
}
