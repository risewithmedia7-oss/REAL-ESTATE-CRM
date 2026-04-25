/**
 * Bundle Analysis Script
 * Run with: npm run analyze
 * Helps identify which chunks are largest and where optimization can happen
 */

// This can be added to package.json as:
// "analyze": "vite build --mode analyze && vite --mode analyze"

// For Rollup analysis, add to package.json:
// "build:analyze": "vite build --mode analyze"

// Then use plugins/rollup-plugin-analyze or similar

import type { Plugin } from 'vite';

export function analyzeBundle(): Plugin {
  return {
    name: 'analyze-bundle',
    apply: 'build',
    enforce: 'post',
    generateBundle(options, bundle) {
      console.log('\n📊 Bundle Analysis:');
      console.log('==================\n');

      let totalSize = 0;
      const entries = Object.entries(bundle)
        .filter(([_, chunk]) => chunk.type === 'asset' || chunk.type === 'chunk')
        .map(([name, chunk]) => {
          const size = 'code' in chunk ? chunk.code?.length || 0 : chunk.source?.length || 0;
          totalSize += size;
          return { name, size };
        })
        .sort((a, b) => b.size - a.size);

      entries.forEach(({ name, size }) => {
        const sizeKb = (size / 1024).toFixed(2);
        const sizeMb = (size / 1024 / 1024).toFixed(3);
        const displaySize = size > 1024 * 1024 ? `${sizeMb}MB` : `${sizeKb}KB`;
        console.log(`  ${name.padEnd(50)} ${displaySize.padStart(10)}`);
      });

      console.log('\n' + '='.repeat(60));
      console.log(
        `Total: ${(totalSize / 1024 / 1024).toFixed(3)}MB (${(totalSize / 1024).toFixed(2)}KB)\n`
      );
    },
  };
}

export default analyzeBundle;
