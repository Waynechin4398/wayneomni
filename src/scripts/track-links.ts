// One GA4 event per click on a link carrying data-ga-event. Shared by MotionSystem and the landing pages.
export function trackLinkClicks() {
  document.addEventListener("click", (event) => {
    const clickedElement = event.target as Element | null;
    const trackedLink = clickedElement?.closest<HTMLAnchorElement>("a[data-ga-event]");
    if (!trackedLink) return;
    const analyticsWindow = window as Window & { gtag?: (command: "event", eventName: string, parameters: Record<string, string>) => void };
    const eventName = trackedLink.dataset.gaEvent;
    if (!eventName || typeof analyticsWindow.gtag !== "function") return;
    analyticsWindow.gtag("event", eventName, {
      contact_method: trackedLink.dataset.gaMethod ?? "unknown",
      cta_location: trackedLink.dataset.gaLocation ?? "unknown",
      link_url: trackedLink.href,
      link_text: trackedLink.textContent?.trim().replace(/\s+/g, " ") ?? "",
      transport_type: "beacon",
    });
  });
}
