// Joins the game's own race and golf rules with the server code into one file: worker.js
import { readFileSync, writeFileSync } from 'node:fs';
const read = p => readFileSync(new URL(p, import.meta.url), 'utf8'), plain = t => t.replace(/^export \{[^}]*\};?$/gm, '').replace(/ export \{ RB, WALL, CUP \};/, '').replace(/^export (const|function|class)/gm, '$1').replace(/;\s*export (const|function)/g, '; $1');
const src = [['../js/golfcore.js', 'golf'], ['../js/races.js', 'races']].map(([p]) => plain(read(p)));
writeFileSync(new URL('worker.js', import.meta.url), '// Made by build.mjs from ../js/golfcore.js, ../js/races.js and src/handler.js. Edit those, then run: node build.mjs\n' + `const { COURSES, replay } = (() => {\n${src[0]}\nreturn { COURSES, replay };\n})();\n` + `const { RACES, fair } = (() => {\n${src[1]}\nreturn { RACES, fair };\n})();\n` + read('src/handler.js'));
console.log('worker.js is up to date');
