import { db } from "@/lib/firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";

export type ActionType =
  | "product_added"
  | "product_edited"
  | "product_deleted"
  | "sale_created"
  | "sale_deleted"
  | "supplier_added"
  | "supplier_edited"
  | "supplier_deleted"
  | "user_created"
  | "user_deleted"
  | "user_role_changed"
  | "user_login"
  | "user_logout"
  | "settings_updated";

interface LogEntry {
  action: ActionType;
  userEmail: string;
  userRole: "admin" | "employee";
  targetName: string;          // e.g. product name, supplier name
  details?: string;            // optional extra info
}

/**
 * Writes a single activity log entry to Firestore.
 * Designed to be fire-and-forget — never throws.
 */
export const logActivity = async (entry: LogEntry): Promise<void> => {
  try {
    await addDoc(collection(db, "activityLog"), {
      ...entry,
      timestamp: Timestamp.now(),
    });
  } catch (err) {
    // Silently fail — activity logging should never block the user
    console.warn("Activity log write failed:", err);
  }
};

/** Human-friendly label for each action type */
export const ACTION_LABELS: Record<ActionType, string> = {
  product_added:     "Added product",
  product_edited:    "Edited product",
  product_deleted:   "Deleted product",
  sale_created:      "Recorded sale",
  sale_deleted:      "Deleted sale",
  supplier_added:    "Added supplier",
  supplier_edited:   "Edited supplier",
  supplier_deleted:  "Deleted supplier",
  user_created:      "Created user",
  user_deleted:      "Deleted user",
  user_role_changed: "Changed user role",
  user_login:        "Logged in",
  user_logout:       "Logged out",
  settings_updated:  "Updated settings",
};

/** Color config per action category */
export const ACTION_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  product:  { bg: "bg-[#006194]/5",  text: "text-[#006194]",   border: "border-[#006194]/10" },
  sale:     { bg: "bg-emerald-50",    text: "text-emerald-700", border: "border-emerald-100" },
  supplier: { bg: "bg-violet-50",     text: "text-violet-700",  border: "border-violet-100" },
  user:     { bg: "bg-amber-50",      text: "text-amber-700",   border: "border-amber-100" },
  auth:     { bg: "bg-sky-50",        text: "text-sky-700",     border: "border-sky-100" },
  settings: { bg: "bg-slate-50",      text: "text-slate-700",   border: "border-slate-100" },
};

export const getActionCategory = (action: ActionType): string => {
  if (action.startsWith("product"))  return "product";
  if (action.startsWith("sale"))     return "sale";
  if (action.startsWith("supplier")) return "supplier";
  if (action === "user_login" || action === "user_logout") return "auth";
  if (action.startsWith("user"))     return "user";
  return "settings";
};
