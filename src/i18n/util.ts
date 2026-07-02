import rawConfig from "../../i18n.config.json";

export type LanguageDirection = "ltr" | "rtl";

export type LanguageConfig = {
  code: string;
  label: string;
  detect: string[];
  dir: LanguageDirection;
};

const config = rawConfig as {
  fallbackLng: string;
  languages: LanguageConfig[];
};

export const fallbackLng = config.fallbackLng;

export const supportedLngs = config.languages.map((l) => l.code);

export const languageOptions = config.languages.map(({ code, label }) => ({
  value: code,
  label,
}));

const dirMap = new Map(config.languages.map((l) => [l.code, l.dir]));
const aliasMap = new Map(
  config.languages.flatMap((l) =>
    l.detect.map((alias) => [alias.toLowerCase(), l.code] as const),
  ),
);


export function normalizeLanguage(value?: string | null): string | null {
  if (!value) return null;
  const lowered = value.trim().toLowerCase();
  if (!lowered) return null;
  if (supportedLngs.includes(lowered)) return lowered;
  for (const [alias, code] of aliasMap) {
    if (lowered === alias || lowered.startsWith(`${alias}-`)) return code;
  }
  return null;
}

export function getLanguageDirection(value?: string | null): LanguageDirection {
  return dirMap.get(normalizeLanguage(value) ?? fallbackLng) ?? "ltr";
}