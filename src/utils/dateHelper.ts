type DateInput =
  | string
  | number
  | Date
  | {
      toDate: () => Date;
    }
  | null
  | undefined;

const englishDateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const indonesiaDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const indonesiaDateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function parseDate(value: DateInput) {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === "object" && "toDate" in value) {
    const date = value.toDate();
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: DateInput) {
  const date = parseDate(value);
  if (!date) return "Tanggal tidak valid";

  return englishDateFormatter.format(date);
}

export function formatDateTime(value: DateInput) {
  const date = parseDate(value);
  if (!date) return "Tanggal tidak valid";

  return indonesiaDateTimeFormatter.format(date);
}

export function formatRelativeTime(value: DateInput) {
  const date = parseDate(value);
  if (!date) return "Tanggal tidak valid";

  const diffInSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  const absoluteDiff = Math.abs(diffInSeconds);
  const suffix = diffInSeconds >= 0 ? "lalu" : "lagi";

  if (absoluteDiff < 60) return "baru saja";
  if (absoluteDiff < 3600)
    return `${Math.floor(absoluteDiff / 60)} menit ${suffix}`;
  if (absoluteDiff < 86400)
    return `${Math.floor(absoluteDiff / 3600)} jam ${suffix}`;
  if (absoluteDiff < 604800)
    return `${Math.floor(absoluteDiff / 86400)} hari ${suffix}`;

  return formatDate(date);
}
