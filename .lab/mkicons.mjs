import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
const r1 = createRequire('/tmp/lab/package.json')('simple-icons');
const r2 = createRequire('/tmp/lab/si11/package.json')('simple-icons');
const map = {
  html5:'siHtml5', css3:'siCss3', javascript:'siJavascript', react:'siReact', typescript:'siTypescript',
  tailwind:'siTailwindcss', python:'siPython', fastapi:'siFastapi', git:'siGit', github:'siGithub',
  vscode:'siVisualstudiocode', linkedin:'siLinkedin', instagram:'siInstagram',
};
let out = `/**
 * Brand glyphs as single 24×24 SVG paths (from Simple Icons, CC0).
 * The same path draws the flat icon in the interface and the relief on the pins.
 */
export const GLYPHS = {
`;
for (const [k,v] of Object.entries(map)) out += `  ${k}: '${(r1[v]||r2[v]).path}',\n`;
out += `} as const;

export type GlyphName = keyof typeof GLYPHS;
`;
mkdirSync('/home/user/sandbox/src/data',{recursive:true});
writeFileSync('/home/user/sandbox/src/data/glyphs.ts', out);
console.log('ok', out.length);
