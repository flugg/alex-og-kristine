export const SITE_URL = "https://alex-kristine.info";

/** All-day event; `end` is exclusive, as calendars expect for all-day events. */
export const EVENT = {
  title: "Alex & Kristine – Save the Date",
  location: "Ingensteds, Brenneriveien 9, 0182 Oslo",
  description: `Sett av dagen! Mer informasjon kommer på ${SITE_URL}`,
  start: "2027-08-07",
  end: "2027-08-08",
} as const;

const compact = (date: string) => date.replaceAll("-", "");

export function googleCalendarUrl() {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: EVENT.title,
    dates: `${compact(EVENT.start)}/${compact(EVENT.end)}`,
    details: EVENT.description,
    location: EVENT.location,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function outlookCalendarUrl(host: "outlook.live.com" | "outlook.office.com") {
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: EVENT.title,
    startdt: EVENT.start,
    enddt: EVENT.end,
    allday: "true",
    body: EVENT.description,
    location: EVENT.location,
  });
  return `https://${host}/calendar/0/action/compose?${params}`;
}

const escapeIcs = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function icsFile() {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Alex og Kristine//Save the Date//NO",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:save-the-date-20270807@alex-kristine.info",
    "DTSTAMP:20261213T000000Z",
    `DTSTART;VALUE=DATE:${compact(EVENT.start)}`,
    `DTEND;VALUE=DATE:${compact(EVENT.end)}`,
    `SUMMARY:${escapeIcs(EVENT.title)}`,
    `LOCATION:${escapeIcs(EVENT.location)}`,
    `DESCRIPTION:${escapeIcs(EVENT.description)}`,
    `URL:${SITE_URL}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
