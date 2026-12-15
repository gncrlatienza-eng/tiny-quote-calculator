const dateTimeFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

// "Dec 15, 2026, 12:15 PM" in the viewer's time zone.
export function formatDateTime(isoDate: string): string {
  return dateTimeFormat.format(new Date(isoDate))
}
