import { context } from 'esbuild';
import { readFile, stat } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';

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

function formatBytes(bytes) {
    return `${(bytes / 1024).toFixed(1)}kb`;
}

const watch = process.argv.includes('--watch');

const buildContext = await context({
    entryPoints: ['src/index.ts'],
    bundle: true,
    minify: !watch,
    outfile: 'dist/automation-glance.js',
    plugins: [
        {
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
        },
        {
            name: 'watch-build-status',
            setup(build) {
                let buildStartedAt;
                build.onStart(() => {
                    buildStartedAt = performance.now();
                    console.log('Build started');
                });
                build.onEnd(async () => {
                    if (!watch) {
                        const { size } = await stat('dist/automation-glance.js');
                        console.log(`dist/automation-glance.js  ${formatBytes(size)}`);
                    }
                    console.log(`Done in ${Math.round(performance.now() - buildStartedAt)}ms\n`);
                });
            },
        },
    ],
});

if (watch) {
    await buildContext.watch();
} else {
    await buildContext.rebuild();
    await buildContext.dispose();
}
