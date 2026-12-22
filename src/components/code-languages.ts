import type { LanguageSupport } from '@codemirror/language';

const PACKS: Record<string, () => Promise<LanguageSupport>> = {
  c_cpp: async () => (await import('@codemirror/lang-cpp')).cpp(),
  python: async () => (await import('@codemirror/lang-python')).python(),
  java: async () => (await import('@codemirror/lang-java')).java(),
  javascript: async () => (await import('@codemirror/lang-javascript')).javascript(),
  rust: async () => (await import('@codemirror/lang-rust')).rust(),
  golang: async () => (await import('@codemirror/lang-go')).go(),
};

/** `null` means plain text: there is no pack for this ace mode, or its chunk failed to load. */
export async function loadLanguagePack(ace: string): Promise<LanguageSupport | null> {
  if (!Object.hasOwn(PACKS, ace)) return null;
  try {
    return await PACKS[ace]!();
  } catch (error) {
    // Plain text keeps the editor usable, but a broken chunk should not go unnoticed.
    console.warn('code language pack failed to load', ace, error);
    return null;
  }
}
