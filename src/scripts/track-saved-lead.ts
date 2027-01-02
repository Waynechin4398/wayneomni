// One ChatGPT Ads "lead_created" per saved enquiry. /api/lead returns an id only when it stored the enquiry: the spam
// trap also answers ok, but without one. Nothing from the form is passed on. Does nothing while the pixel is off.
export function trackSavedLead(leadId?: string) {
  if (!leadId) return;
  try {
    const { chatgptPixel } = window as Window & { chatgptPixel?: { push: (call: unknown[]) => void } };
    chatgptPixel?.push(["measure", "lead_created", { type: "customer_action" }]);
  } catch (error) {
    console.warn("ChatGPT Ads pixel", error); // never let tracking break a form that was saved
  }
}
