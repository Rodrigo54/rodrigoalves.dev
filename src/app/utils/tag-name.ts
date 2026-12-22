/** Escrita oficial de cada tag. Nos posts e na URL ela fica em minúsculas, sem pontuação. */
export const TAG_NAMES: Record<string, string> = {
  angular: 'Angular',
  'chat-gpt': 'ChatGPT',
  'claude-code': 'Claude Code',
  jekyll: 'Jekyll',
  nodejs: 'Node.js',
  php: 'PHP',
  react: 'React',
  typescript: 'TypeScript',
};

/** Nome para exibir. Uma tag fora da lista (ex.: digitada na URL) aparece só com a inicial maiúscula. */
export function formatTagName(tag: string): string {
  return TAG_NAMES[tag] ?? tag.charAt(0).toUpperCase() + tag.slice(1);
}
