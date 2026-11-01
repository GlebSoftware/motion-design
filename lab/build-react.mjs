// build-react.mjs: bundle a React + motion/react entry into one browser script with esbuild,
// so React pieces can be previewed (and rendered) from a plain HTML file, no dev server.
//
//   node build-react.mjs <entry.tsx> [--out bundle.js]     default out: <entry dir>/<name>.bundle.js
//   node build-react.mjs --demo                            rebuild templates/motion-react/demo
//
// Uses the lab's own node_modules (react 19, react-dom 19, motion 14.6.0, esbuild).
import { build } from 'esbuild';
import { join, resolve, dirname, basename } from 'node:path';
import { parseArgs, LIBRARY_DIR, LAB_DIR } from './lib/common.mjs';

const args = parseArgs();
const entry = args.demo ? join(LIBRARY_DIR, 'templates', 'motion-react', 'demo', 'Demo.tsx') : args._[0] && resolve(args._[0]);
if (!entry) { console.log('usage: node build-react.mjs <entry.tsx> [--out bundle.js] | --demo'); process.exit(1); }
const out = args.out ? resolve(args.out) : args.demo ? join(dirname(entry), 'demo.bundle.js') : join(dirname(entry), basename(entry).replace(/\.[jt]sx?$/, '.bundle.js'));

const res = await build({
  entryPoints: [entry], bundle: true, outfile: out, format: 'iife', platform: 'browser', target: 'es2020',
  jsx: 'automatic', minify: !args.dev, sourcemap: false, define: { 'process.env.NODE_ENV': '"production"' },
  nodePaths: [join(LAB_DIR, 'node_modules')], logLevel: 'warning', metafile: true,
});
const bytes = Object.values(res.metafile.outputs)[0].bytes;
console.log(`  -> ${out} (${(bytes / 1024).toFixed(0)} KB)`);
