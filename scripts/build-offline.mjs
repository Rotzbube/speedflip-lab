import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Generate the standalone trainer from the marked shared markup and source files.
function makeOffline(files){
 const html=files['index.html'];
 const section=name=>{const start='<!-- SHARED '+name+' START -->',end='<!-- SHARED '+name+' END -->';const i=html.indexOf(start),j=html.indexOf(end);if(i<0||j<i)throw Error('Missing '+name);return html.slice(i+start.length,j).trim()};
 const header=section('HEADER').replace(/<!-- WEB ONLY START -->[\s\S]*?<!-- WEB ONLY END -->/g,'').replace('<h1>Speedflip Lab</h1>','<h1>Speedflip Lab · Offline</h1>');
 return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#0b1019"><title>Speedflip Lab | Offline Trainer</title>\n<style>'+files['css/trainer.css']+'</style>\n</head><body><main>\n'+header+'\n'+section('TRAINER')+'\n<footer><details class="privacy-notice"><summary data-i18n="Privacy notice">Privacy notice</summary><p data-i18n="Privacy local processing">Controller inputs and training results are processed locally in your browser.</p><p data-i18n="Analytics availability">Analytics is not loaded in offline copies.</p></details><div style="font-size:11px;opacity:.85;margin-top:8px">Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.</div></footer></main>\n<script>'+files['js/translations.js']+'\n</script>\n<script>'+files['js/trainer.js']+'\n</script>\n</body></html>\n';
}

const root = new URL('../', import.meta.url);
const paths = ['index.html', 'css/trainer.css', 'js/translations.js', 'js/trainer.js'];
const files = Object.fromEntries(paths.map(path => [path, readFileSync(new URL(path, root), 'utf8')]));
const output = makeOffline(files);
const target = fileURLToPath(new URL('offline.html', root));
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== output) throw new Error('offline.html is stale. Run node scripts/build-offline.mjs');
  console.log('Offline build is current.');
} else {
  writeFileSync(target, output, 'utf8');
  console.log('Generated offline.html');
}
