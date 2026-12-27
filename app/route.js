// "/" is the public landing page in Arabic. Signed-in people are sent on to the app (see GATE in lib/landing/html.js).
import { landingResponse } from "@/lib/landing/html";

export const dynamic = "force-static";
export const GET = () => landingResponse("ar");
