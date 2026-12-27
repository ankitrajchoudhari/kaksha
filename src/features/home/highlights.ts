/** The three numbers under the hero's buttons. Every one comes from settings or the catalogue. */
export const heroHighlights = (courseCount: number, site: { recordingDays: number; thresholdPercent: number }) => [
  // A plain count: "5", not "05", so it reads like the other two numbers.
  { value: String(courseCount), label: courseCount === 1 ? "Live course on the timetable" : "Live courses on the timetable" },
  { value: String(site.recordingDays), label: "Days to rewatch every class" },
  { value: `${site.thresholdPercent}%`, label: "Attendance earns a certificate" },
];
