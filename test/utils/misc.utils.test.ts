import { describe, it } from 'mocha';
import assert from 'node:assert/strict';
import type { AutomationCondition, AutomationTrigger } from '../../src/types.ts';
import { listUsedDomains } from '../../src/utils/misc.utils.ts';

describe('listUsedDomains', () => {
    it('returns an empty list when no items are provided', () => {
        assert.deepEqual(listUsedDomains(), []);
    });

    it('extracts dotted trigger domains and removes duplicates', () => {
        const triggers: AutomationTrigger[] = [
            { trigger: 'sensor.changed' },
            { trigger: 'binary_sensor.turned_on' },
            { trigger: 'sensor.updated' },
        ];

        assert.deepEqual(listUsedDomains(triggers), ['sensor', 'binary_sensor']);
    });

    it('includes supported legacy trigger types and ignores unknown', () => {
        const triggers: AutomationTrigger[] = [
            { trigger: 'calendar' },
            { trigger: 'unsupported' },
            { trigger: 'zone' },
        ];

        assert.deepEqual(listUsedDomains(triggers), ['calendar', 'zone']);
    });

    it('collects domains recursively from nested logical conditions', () => {
        const conditions: AutomationCondition[] = [
            {
                condition: 'and',
                conditions: [
                    { condition: 'sensor.is_state' },
                    {
                        condition: 'or',
                        conditions: [
                            { condition: 'zone' },
                            { condition: 'binary_sensor.is_on' },
                            { condition: 'unsupported' },
                        ],
                    },
                    { condition: 'sensor.is_numeric' },
                ],
            },
        ];

        assert.deepEqual(listUsedDomains(conditions), ['sensor', 'zone', 'binary_sensor']);
    });
});
