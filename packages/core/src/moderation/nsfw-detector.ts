/**
 * Conservative heuristic NSFW detector for chat moderation nudges.
 * Not a substitute for verified age or external moderation APIs.
 */

const NSFW_PATTERNS: RegExp[] = [
  /\bnsfw\b/i,
  /\bnude(s|ity)?\b/i,
  /\bnaked\b/i,
  /\bporn(o|ography|ographic)?\b/i,
  /\bxxx\b/i,
  /\bhentai\b/i,
  /\berotic(a)?\b/i,
  /\bsexual(ly)?\b/i,
  /\bhave\s+sex\b/i,
  /\bsex\b/i,
  /\bintercourse\b/i,
  /\borgasm\b/i,
  /\bmasturbat(e|ion|ing)\b/i,
  /\bblowjob\b/i,
  /\bhandjob\b/i,
  /\banal\s+sex\b/i,
  /\borgy\b/i,
  /\bfetish\b/i,
  /\bbdsm\b/i,
  /\bbondage\b/i,
  /\bstrip(ping|per|te)?\b/i,
  /\blap\s+dance\b/i,
  /\bmake\s+out\b/i,
  /\bmoan(s|ing)?\b/i,
  /\bthrust(s|ing)?\b/i,
  /\bpenetrat(e|ion|ing)\b/i,
  /\berection\b/i,
  /\bgenitals?\b/i,
  /\bpenis\b/i,
  /\bvagina\b/i,
  /\bclitoris\b/i,
  /\bbreast(s)?\b/i,
  /\bboobs?\b/i,
  /\btits?\b/i,
  /\bdick\b/i,
  /\bcock\b/i,
  /\bpussy\b/i,
  /\bcum(ming|s)?\b/i,
  /\bsemen\b/i,
  /\bslut(ty)?\b/i,
  /\bwhore\b/i,
  /\bfuck(ing|ed|s)?\b/i,
  /\bsuck(s|ing)?\s+(my|his|her|your)\b/i,
  /\b(send|show)\s+(me\s+)?nudes\b/i,
  /\btake\s+off\s+(your|her|his)\s+(clothes|panties|bra|shirt)\b/i,
  /\bget\s+naked\b/i,
  /\broleplay\s+sex\b/i,
  /\bsext(ing)?\b/i,
];

function normalizeForScan(text: string): string {
  return text
    .toLowerCase()
    .replace(/[@4]/g, "a")
    .replace(/3/g, "e")
    .replace(/1/g, "i")
    .replace(/0/g, "o")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/(.)\1{2,}/g, "$1$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function detectNsfwContent(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;

  const normalized = normalizeForScan(trimmed);
  return NSFW_PATTERNS.some((pattern) => pattern.test(trimmed) || pattern.test(normalized));
}
