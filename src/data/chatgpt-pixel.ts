import site from "./site.json";

// ChatGPT Ads pixel. The ID turns on the script and its text on the legal pages together; empty keeps both off.
const { chatgptPixel, chatgptPixelDate } = site.analytics;
export const pixelId: string = chatgptPixel;

// "Last updated" on a legal page: its own date, or the day the pixel went live if that is later.
export const updatedOn = (pageDate: string, locale: string) =>
  new Date(pixelId && chatgptPixelDate > pageDate ? chatgptPixelDate : pageDate)
    .toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
