import { describe, it } from 'mocha';
import { renderGeneric } from '../../src/renderers/generic.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderGeneric', () => {
    it('renders localized trigger and condition names', () => {
        const hass = createMockHass();

        assertTemplate(
            renderGeneric(hass, { trigger: 'sensor.changed' }),
            'changed',
        );
        assertTemplate(
            renderGeneric(hass, { condition: 'sensor.is_state' }),
            'is in state',
        );
    });

    it('renders duration and zone', () => {
        const hass = createMockHass({
            entities: {
                'zone.home': { name: 'Home' },
            },
        });

        assertTemplate(
            renderGeneric(hass, {
                trigger: 'sensor.changed',
                options: {
                    for: { seconds: 30 },
                    zone: 'zone.home',
                },
            }),
            'changed for 00:00:30 ·  Home',
        );
    });

    it('renders offsets', () => {
        const hass = createMockHass();

        assertTemplate(
            renderGeneric(hass, {
                trigger: 'sensor.changed',
                options: {
                    offset: { minutes: 5 },
                },
            }),
            'changed +00:05:00',
        );

        assertTemplate(
            renderGeneric(hass, {
                trigger: 'sensor.changed',
                options: {
                    offset: { minutes: 5 },
                    offset_type: 'before',
                },
            }),
            'changed -00:05:00',
        );
    });

    it('renders number threshold values with units', () => {
        assertTemplate(
            renderGeneric(createMockHass(), {
                trigger: 'sensor.changed',
                options: {
                    threshold: {
                        type: 'above',
                        value: {
                            active_choice: 'number',
                            number: 20,
                            unit_of_measurement: '°C',
                        },
                    },
                },
            }),
            'changed · above 20°C',
        );
    });

    it('renders entity threshold values using entity names', () => {
        const hass = createMockHass({
            entities: {
                'sensor.limit': { name: 'Limit' },
            },
        });

        assertTemplate(
            renderGeneric(hass, {
                condition: 'sensor.is_state',
                options: {
                    threshold: {
                        type: 'below',
                        value: {
                            active_choice: 'entity',
                            entity: 'sensor.limit',
                        },
                    },
                },
            }),
            'is in state · below Limit',
        );
    });

    it('renders range thresholds', () => {
        const hass = createMockHass();
        const lower = { active_choice: 'number' as const, number: 10 };
        const upper = { active_choice: 'number' as const, number: 20 };

        assertTemplate(
            renderGeneric(hass, {
                trigger: 'sensor.changed',
                options: {
                    threshold: {
                        type: 'between',
                        value_min: lower,
                        value_max: upper,
                    },
                },
            }),
            'changed · between 10 and 20',
        );
        assertTemplate(
            renderGeneric(hass, {
                trigger: 'sensor.changed',
                options: {
                    threshold: {
                        type: 'outside',
                        value_min: lower,
                        value_max: upper,
                    },
                },
            }),
            'changed · outside 10 and 20',
        );
    });

    it('renders unknown threshold types as-is', () => {
        assertTemplate(
            renderGeneric(createMockHass(), {
                trigger: 'sensor.changed',
                options: {
                    threshold: { type: 'custom' },
                },
            }),
            'changed · custom',
        );
    });

    it('renders option and HVAC mode lists', () => {
        assertTemplate(
            renderGeneric(createMockHass(), {
                trigger: 'sensor.changed',
                options: {
                    option: ['eco', 'comfort'],
                    hvac_mode: ['heat', 'cool'],
                },
            }),
            'changed (eco, comfort) (heat, cool)',
        );
    });

    it('renders event types in code tags', () => {
        assertTemplate(
            renderGeneric(createMockHass(), {
                trigger: 'sensor.changed',
                options: {
                    event_type: ['started', 'stopped'],
                },
            }),
            'changed <code>[started]</code> <code>[stopped]</code>',
        );
    });
});
