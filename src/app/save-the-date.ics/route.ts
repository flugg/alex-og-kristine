import { icsFile } from "@/lib/save-the-date";

export const dynamic = "force-static";

export function GET() {
  return new Response(icsFile(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="alex-og-kristine.ics"',
    },
  });
}
