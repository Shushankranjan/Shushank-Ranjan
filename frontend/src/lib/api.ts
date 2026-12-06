import { fetchWithRetry } from "./fetchWithRetry";
import {
  apiBaseUrl,
  contactDisabledMessage,
  contactFormEnabled,
  web3FormsAccessKey,
  writesEnabled,
} from "./runtimeConfig";

export class ContactSubmissionError extends Error {}

const contactFailure = "Unable to send your message right now. Please use the email link instead.";

export interface ContactFormPayload {
  name: string;
  email: string;
  message: string;
}

interface ApiResponse {
  ok: boolean;
  message?: string;
  error?: string;
}

export interface PortfolioEventPayload {
  eventType: "page_view" | "project_click";
  path: string;
  projectSlug?: string;
  metadata?: Record<string, unknown>;
}

export interface PortfolioStats {
  portfolioViews: number;
  projectClicks: number;
  messagesReceived: number;
  resumeDownloads: number;
  apiStatus: string;
}

export async function submitContactForm(payload: ContactFormPayload) {
  if (!contactFormEnabled) throw new ContactSubmissionError(contactDisabledMessage);

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_key: web3FormsAccessKey,
        name: payload.name,
        email: payload.email,
        message: payload.message,
        subject: `New portfolio message from ${payload.name}`,
        from_name: "Shushank Ranjan Portfolio",
      }),
    });
    if (!response.ok) throw new ContactSubmissionError(contactFailure);
    const data = (await response.json()) as { success: boolean };
    if (data.success !== true) throw new ContactSubmissionError(contactFailure);
  } catch (error) {
    if (error instanceof ContactSubmissionError) throw error;
    throw new ContactSubmissionError(contactFailure);
  }

  if (!writesEnabled || !apiBaseUrl) {
    return { ok: true, message: "Your message was sent successfully." };
  }

  try {
    const response = await fetchWithRetry(`${apiBaseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = response.ok ? ((await response.json()) as ApiResponse) : null;
    if (data?.ok === true) return { ok: true, message: "Your message was sent successfully." };
  } catch {
    // Email delivery has succeeded; report if optional portfolio logging is unavailable.
  }

  return {
    ok: true,
    message: "Your email was sent, but portfolio message logging is unavailable.",
  };
}

export async function trackPortfolioEvent(payload: PortfolioEventPayload) {
  if (!writesEnabled || !apiBaseUrl) return;
  try {
    const route =
      payload.eventType === "page_view"
        ? "/track/page-view"
        : "/track/project-click";

    await fetchWithRetry(`${apiBaseUrl}${route}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // Fire-and-forget tracking should never interrupt the user flow.
  }
}

export async function fetchPortfolioStats() {
  if (!apiBaseUrl) throw new Error("Portfolio API is not configured.");
  const response = await fetchWithRetry(`${apiBaseUrl}/api/stats`);
  const data = (await response.json()) as { ok: boolean; data?: PortfolioStats; error?: string };

  if (!response.ok || !data.data) {
    throw new Error(data.error || "Unable to load portfolio stats.");
  }

  return data.data;
}

export async function trackResumeDownload(source: string) {
  if (!writesEnabled || !apiBaseUrl) return;
  try {
    await fetchWithRetry(`${apiBaseUrl}/track/resume-download`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source,
        metadata: {
          path: window.location.pathname,
        },
      }),
    });
  } catch {
    // Tracking should never block the actual resume download.
  }
}
