// Calendly links open Calendly's own pop-up on this page, because only then does Calendly tell us that a call was
// booked. Nothing loads from Calendly until a visitor taps such a link. If its files are blocked or slow, the visitor
// goes to Calendly itself, and without JavaScript the link opens a new tab as before.
// https://calendly.com/help/advanced-calendly-embed-for-developers
const CALENDLY = "https://calendly.com";
const WIDGET = "https://assets.calendly.com/assets/external/widget";

const page = window as Window & {
  Calendly?: { initPopupWidget: (options: { url: string }) => void };
  chatgptPixel?: { push: (call: unknown[]) => void };
};

const add = (element: HTMLScriptElement | HTMLLinkElement) =>
  new Promise((resolve, reject) => {
    element.onload = resolve;
    element.onerror = reject;
    document.head.append(element);
  });

const loadWidget = () => {
  const files = [];
  if (!page.Calendly) files.push(add(Object.assign(document.createElement("script"), { src: `${WIDGET}.js` })));
  // Page transitions clear it from <head>, so check every time.
  if (!document.head.querySelector(`link[href="${WIDGET}.css"]`)) {
    files.push(add(Object.assign(document.createElement("link"), { rel: "stylesheet", href: `${WIDGET}.css` })));
  }
  return Promise.all(files);
};

let opening = false;
document.addEventListener("click", async (event) => {
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(`a[href^="${CALENDLY}/"]`);
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (opening) return;
  opening = true;
  try {
    await Promise.race([loadWidget(), new Promise((_, reject) => setTimeout(reject, 5000))]);
    page.Calendly!.initPopupWidget({ url: link.href });
  } catch {
    location.assign(link.href); // a new tab opened this late would be blocked as a pop-up
  }
  opening = false;
});

// A booked call is one "appointment_scheduled" in ChatGPT Ads. Nothing about the visitor or the time is passed on.
let lastBooking: string | undefined;
window.addEventListener("message", ({ origin, data }) => {
  if (origin !== CALENDLY || data?.event !== "calendly.event_scheduled") return;
  const booking: string | undefined = data.payload?.invitee?.uri;
  if (booking && booking === lastBooking) return;
  lastBooking = booking;
  page.chatgptPixel?.push(["measure", "appointment_scheduled", { type: "customer_action" }]);
});
