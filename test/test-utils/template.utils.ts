import assert from 'node:assert/strict';
import { RenderFn } from '../../src/types';

export function assertTemplate(template: ReturnType<RenderFn>, expected: string) {
    const result = templateText(template);
    assert.equal(multitrim(result), multitrim(expected));
}

export function templateText(value: unknown): string {
    if (value === null || value === undefined || typeof value === 'boolean' || typeof value === 'symbol') {
        return '';
    }

    if (typeof value === 'string' || typeof value === 'number') {
        return String(value);
    }

    if (Array.isArray(value)) {
        return value.map(templateText).join('');
    }

    if (typeof value === 'object' && 'strings' in value && 'values' in value) {
        const strings = value.strings as readonly string[];
        const values = value.values as readonly unknown[];

        return strings.reduce(
            (result, part, index) => result + part + (index < values.length ? templateText(values[index]) : ''),
            '',
        );
    }

    return String(value);
}

function multitrim(str: string) {
    return str.split('\n')
        .map(line => line.trim())
        .filter(line => line.length)
        .join('\n');
}
