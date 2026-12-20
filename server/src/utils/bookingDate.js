// YieldShare operates on whole calendar days in India, not UTC timestamps.
export const BOOKING_TIME_ZONE = "Asia/Kolkata";

export function todayInIndia(now = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: BOOKING_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(now);
    const value = (type) => parts.find(part => part.type === type).value;
    return `${value("year")}-${value("month")}-${value("day")}`;
}

export function isCalendarDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + "T00:00:00.000Z");
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}
