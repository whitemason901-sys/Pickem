/**
 * The Emissaries team. Names are confirmed; titles, bios and direct contact
 * details are not yet supplied, so they are `null` and the Our Agents page
 * shows a clearly marked placeholder. Do not fill these with guesses.
 */
export type Agent = {
  name: string;
  /** PLACEHOLDER until supplied: official title. */
  title: string | null;
  /** PLACEHOLDER until supplied: a short, factual bio. */
  summary: string | null;
  phone?: { display: string; href: string };
  email?: string;
};

export const agents: Agent[] = [
  { name: "Camden", title: null, summary: null },
  { name: "Chris", title: null, summary: null },
  { name: "Mason White", title: null, summary: null },
];
