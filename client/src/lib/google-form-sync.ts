/**
 * Sync student enrollment data to Google Form / Google Sheets.
 * Posts data to the Google Form's formResponse endpoint in no-cors mode.
 * This silently adds a row to the linked Google Sheet.
 */

const GOOGLE_FORM_ACTION_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSeORpWTKZtubX16NG_GfdHV33xOyNuctw3d4kHpRRyueuGcKQ/formResponse";

// Mapping of student fields → Google Form entry IDs
const ENTRY_IDS = {
  fullName: "entry.880126738",
  email: "entry.1743752522",
  phone: "entry.2087811449",
  age: "entry.1368527383",
  school: "entry.1800757699",
  classLevel: "entry.1942195509",
  parentName: "entry.1668934640",
  parentPhone: "entry.164558338",
  parentEmail: "entry.1934195417",
  track: "entry.1773984133",
  format: "entry.1498388599",
} as const;

interface StudentData {
  fullName: string;
  email: string;
  phone: string;
  age: number;
  school: string;
  classLevel: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  track: string;
  format: string;
}

// Map app values to Google Form option labels
function mapTrack(track: string): string {
  switch (track) {
    case "python-ml":
      return "Python/Machine Learning";
    default:
      return "No-code/Entrepreneurship";
  }
}

function mapFormat(format: string): string {
  switch (format) {
    case "hybrid":
      return "Hybrid";
    default:
      return "Fully Online (Zoom/Google Meet)";
  }
}

function mapClassLevel(level: string): string {
  const map: Record<string, string> = {
    "SS1": "SSS 1",
    "SSS1": "SSS 1",
    "SS2": "SSS 2",
    "SSS2": "SSS 2",
    "SS3": "SSS 3",
    "SSS3": "SSS 3",
    "JSS3": "JSS 3",
    "JSS 3": "JSS 3",
    "School Leaver": "School Leaver",
  };
  return map[level] || level;
}

export async function syncToGoogleForm(data: StudentData): Promise<boolean> {
  try {
    const formData = new URLSearchParams();

    // Google's built-in email collection field (required)
    formData.append("emailAddress", data.email);

    // Custom form fields
    formData.append(ENTRY_IDS.fullName, data.fullName);
    formData.append(ENTRY_IDS.email, data.email);
    formData.append(ENTRY_IDS.phone, data.phone);
    formData.append(ENTRY_IDS.age, String(data.age));
    formData.append(ENTRY_IDS.school, data.school);
    formData.append(ENTRY_IDS.classLevel, mapClassLevel(data.classLevel));
    formData.append(ENTRY_IDS.parentName, data.parentName);
    formData.append(ENTRY_IDS.parentPhone, data.parentPhone);
    formData.append(ENTRY_IDS.parentEmail, data.parentEmail);
    formData.append(ENTRY_IDS.track, mapTrack(data.track));
    formData.append(ENTRY_IDS.format, mapFormat(data.format));

    // Required metadata for Google Forms submission
    formData.append("pageHistory", "0");
    formData.append("fbzx", "0");

    // Submit in no-cors mode — we won't get a readable response,
    // but the data will be recorded in Google Sheets
    await fetch(GOOGLE_FORM_ACTION_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    console.log("[Google Form Sync] Data sent successfully");
    return true;
  } catch (err) {
    console.error("[Google Form Sync] Failed to sync:", err);
    return false;
  }
}
