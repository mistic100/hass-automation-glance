import { describe, it } from 'mocha';
import { renderNumericState } from '../../src/renderers/numericState.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderNumericState', () => {
    const hass = createMockHass({
        entities: {
            'sensor.temperature': { name: 'Temperature' },
            'sensor.limit': { name: 'Limit' },
        },
        states: {
            'sensor.temperature': {},
        },
    });

    it('renders numeric bounds, attribute, template, and duration', () => {
        assertTemplate(
            renderNumericState(hass, {
                trigger: 'numeric_state',
                entity_id: 'sensor.temperature',
                attribute: 'temperature',
                value_template: '{{ value }}',
                above: 20,
                below: 25,
                for: { minutes: 2 },
            }),
            `<code>[temperature]</code> <code>{...}</code> above 20 and below 25 for 00:02:00`,
        );
    });

    it('uses the entity name for an entity-based threshold', () => {
        assertTemplate(
            renderNumericState(hass, {
                trigger: 'numeric_state',
                entity_id: 'sensor.temperature',
                above: 'sensor.limit',
            }),
            `above Limit`,
        );
    });
});
