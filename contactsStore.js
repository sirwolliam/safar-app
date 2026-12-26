/**
 * contactsStore.js — Safar
 * Loading and importing for My Contacts (safar_journey_contacts_v1).
 *
 * Schema: array of { id, name, role, phone, whatsapp, email, note, photoUri }.
 * Whether a contact is a favorite is not stored here: bookmarkStore.js decides.
 * Older records may still carry an unused `starred` value.
 *
 * Older versions of the onboarding import saved one flat object at this key
 * instead of an array. loadContacts() converts that to records and writes the
 * corrected array back once. Always read the key through loadContacts().
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { makeId } from "./checklistStore";

const CONTACTS_KEY = "safar_journey_contacts_v1";

function text(v) {
  if (typeof v === "string") return v.trim();
  return typeof v === "number" ? String(v) : "";
}

function makeContact(name, role, phone, note) {
  return {
    id: makeId("contact-"), name, role, phone, whatsapp: "", email: "",
    note, photoUri: null,
  };
}

// Converts the import's flat details object into contact records. Every
// non-empty field ends up in a record, so nothing is dropped.
export function contactsFromImport(details) {
  if (!details || typeof details !== "object" || Array.isArray(details)) return [];
  const hotel        = text(details.hotel);
  const hotelAddress = text(details.hotelAddress);
  const airline      = text(details.airline);
  const flightNumber = text(details.flightNumber);
  const agent        = text(details.agent);
  const leader       = text(details.groupLeader);
  const leaderPhone  = text(details.groupLeaderPhone);
  const emergency    = text(details.emergency);

  const list = [];
  if (hotel || hotelAddress) list.push(makeContact(hotel || "Hotel", "Hotel", "", hotelAddress));
  if (airline || flightNumber) list.push(makeContact(airline || "Airline", "Airline", "", flightNumber ? "Flight " + flightNumber : ""));
  if (agent) list.push(makeContact(agent, "Travel Agent", "", ""));
  if (leader || leaderPhone) list.push(makeContact(leader || "Group Leader", "Group Leader", leaderPhone, ""));
  if (emergency) {
    // Free text: may be a name, a number, or both. Keep the full text in the note.
    const match = emergency.match(/\+?\d[\d\s().-]{5,}\d/);
    const phone = match ? match[0] : "";
    list.push(makeContact("Emergency contact", "Emergency", phone, phone === emergency ? "" : emergency));
  }
  return list;
}

// Throws if storage can't be read or parsed, so callers that append never
// mistake a failed read for an empty list and overwrite saved contacts.
export async function loadContacts() {
  const raw = await AsyncStorage.getItem(CONTACTS_KEY);
  const stored = raw ? JSON.parse(raw) : [];
  if (Array.isArray(stored)) return stored;

  const repaired = contactsFromImport(stored);
  try {
    await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(repaired));
  } catch {
    // Write-back failed: use the repaired list for this session, retry next load.
  }
  return repaired;
}

// Appends to the saved list. A record identical to a saved one is skipped, so
// running the same import twice doesn't duplicate it.
export async function appendContacts(records) {
  const current = await loadContacts();
  const same = (a, b) =>
    a.name === b.name && a.role === b.role &&
    (a.phone || "") === (b.phone || "") && (a.note || "") === (b.note || "");
  const fresh = records.filter((r) => !current.some((c) => c && same(c, r)));
  if (fresh.length === 0) return current;
  const next = [...current, ...fresh];
  await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(next));
  return next;
}
