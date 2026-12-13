/**
 * Shared by the form (client) and /api/inquiry (server), so validation rules
 * live in exactly one place.
 */
export type FieldType = "text" | "email" | "tel" | "select" | "textarea";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  autoComplete?: string;
  placeholder?: string;
  /** Spans both columns on wide screens. */
  wide?: boolean;
};

export type InquiryKind = "general" | "buyer" | "seller" | "property";

const contactFields: Field[] = [
  { name: "name", label: "Your name", type: "text", required: true, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
  { name: "phone", label: "Phone (optional)", type: "tel", autoComplete: "tel" },
];

export const forms: Record<InquiryKind, Field[]> = {
  general: [
    ...contactFields,
    {
      name: "topic",
      label: "I’d like to talk about",
      type: "select",
      required: true,
      options: ["Buying a home", "Selling a home", "Both buying and selling", "Joining the team", "Something else"],
    },
    { name: "message", label: "How can we help?", type: "textarea", required: true, wide: true },
  ],
  buyer: [
    ...contactFields,
    {
      name: "timeline",
      label: "When are you hoping to move?",
      type: "select",
      required: true,
      options: ["As soon as possible", "Within 3 months", "3 to 6 months", "6 to 12 months", "Just exploring"],
    },
    {
      name: "budget",
      label: "Price range",
      type: "select",
      options: ["Under $750k", "$750k to $1.25M", "$1.25M to $2M", "$2M to $3M", "$3M and above", "Not sure yet"],
    },
    { name: "areas", label: "Neighborhoods you love", type: "text", placeholder: "Anywhere near the water…" },
    { name: "message", label: "Tell us about the home you’re imagining", type: "textarea", wide: true },
  ],
  seller: [
    ...contactFields,
    { name: "address", label: "Property address", type: "text", required: true, autoComplete: "street-address" },
    {
      name: "propertyType",
      label: "Property type",
      type: "select",
      required: true,
      options: ["Single-family home", "Townhome", "Condominium", "Multi-family", "Land", "Other"],
    },
    {
      name: "timeline",
      label: "When are you thinking of selling?",
      type: "select",
      required: true,
      options: ["Within 3 months", "3 to 6 months", "6 to 12 months", "Just curious about value"],
    },
    { name: "message", label: "Anything we should know about the home?", type: "textarea", wide: true },
  ],
  property: [
    ...contactFields,
    {
      name: "interest",
      label: "I’d like to",
      type: "select",
      required: true,
      options: ["Schedule a private showing", "Receive more details", "Ask a question"],
    },
    { name: "message", label: "Message", type: "textarea", wide: true },
  ],
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s.-]{7,20}$/;

export type Values = Record<string, string>;
export type Errors = Record<string, string>;

export function validate(kind: InquiryKind, values: Values): Errors {
  const errors: Errors = {};
  for (const f of forms[kind]) {
    const v = (values[f.name] ?? "").trim();
    if (f.required && !v) {
      errors[f.name] = f.type === "select" ? "Please choose an option." : "This field is required.";
      continue;
    }
    if (!v) continue;
    if (v.length > (f.type === "textarea" ? 4000 : 200)) errors[f.name] = "That’s a little too long.";
    else if (f.type === "email" && !EMAIL.test(v)) errors[f.name] = "Please enter a valid email address.";
    else if (f.type === "tel" && !PHONE.test(v)) errors[f.name] = "Please enter a valid phone number.";
    else if (f.options && !f.options.includes(v)) errors[f.name] = "Please choose an option.";
  }
  return errors;
}

export const isInquiryKind = (k: unknown): k is InquiryKind =>
  typeof k === "string" && k in forms;
