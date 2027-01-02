// Cloudflare Pages Function → https://wayneomni.com/api/checklist
// Emails the Google Ads audit checklist PDF link. Logic lives in /server/checklist.
import { handleChecklistRequest } from "../../server/checklist/handler.js";

export const onRequest = (context) =>
  handleChecklistRequest(context.request, context.env, context.waitUntil.bind(context));
