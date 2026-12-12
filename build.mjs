import { readFile } from 'node:fs/promises';
import { context } from 'esbuild';

export function flattenTranslationsPlugin() {
    return {
        name: 'flatten-translations',
        setup(build) {
            build.onLoad({ filter: /[\\/]translations[\\/].+\.json$/ }, async ({ path }) => {
                const source = JSON.parse(await readFile(path, 'utf8'));
                return {
                    contents: JSON.stringify(flatten(source)),
                    loader: 'json',
                };
            });
        },
    };
}

function flatten(value, prefix = '', result = {}) {
    for (const [key, child] of Object.entries(value)) {
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof child === 'string') {
            result[path] = child;
        } else if (child && typeof child === 'object' && !Array.isArray(child)) {
            flatten(child, path, result);
        }
    }
    return result;
}

const buildContext = await context({
    entryPoints: ['src/index.ts'],
    bundle: true,
    minify: !process.argv.includes('--watch'),
    outfile: 'dist/automation-glance.js',
    plugins: [flattenTranslationsPlugin()],
});

if (process.argv.includes('--watch')) {
    await buildContext.watch();
} else {
    await buildContext.rebuild();
    await buildContext.dispose();
}
