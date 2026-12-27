// "/fr" is the public landing page in French.
import { landingResponse } from "@/lib/landing/html";

export const dynamic = "force-static";
export const GET = () => landingResponse("fr");
