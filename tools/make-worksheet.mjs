// Writes SCRIPT.md from js/script.js so the worksheet and the app stay in step.
import { SCRIPT } from '../js/script.js';
import { writeFileSync } from 'node:fs';
let md = '# Narration worksheet\n\nWrite or dictate your own words under each clip. The outline says what the clip should get across; it is never shown to patients.\n';
for (const s of SCRIPT) {
  md += `\n## ${s.title}  \`${s.id}\`\n\nOutline:\n${s.cover.map((c) => `- ${c}`).join('\n')}\n\nYour words:\n\n> ${s.words || '_(to write)_'}\n`;
}
writeFileSync(new URL('../SCRIPT.md', import.meta.url), md);
console.log(SCRIPT.length + ' clips');
