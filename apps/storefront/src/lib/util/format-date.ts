/** Fixed locale, so the server and every browser print the same text. */
export const formatDate = (
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  }
) => new Intl.DateTimeFormat("en-GB", options).format(new Date(date))
