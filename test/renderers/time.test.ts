import { describe, it } from 'mocha';
import { renderTime } from '../../src/renderers/time.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderTime', () => {
    const hass = createMockHass();

    it('renders time trigger', () => {
        assertTemplate(
            renderTime(hass, {
                trigger: 'time',
                at: '12:00',
            }),
            '12:00',
        );
    });

    it('renders time conditions with localized labels', () => {
        assertTemplate(
            renderTime(hass, {
                condition: 'time',
                after: '10:00',
                before: '14:00',
            }),
            'After 10:00 and Before 14:00',
        );
    });

    it('renders localized weekdays', () => {
        assertTemplate(
            renderTime(hass, {
                trigger: 'time',
                at: '12:00',
                weekday: ['mon'],
            }),
            '12:00 · Monday',
        );

        assertTemplate(
            renderTime(hass, {
                trigger: 'time',
                at: '12:00',
                weekday: ['mon', 'fri'],
            }),
            '12:00 · Monday, Friday',
        );

        assertTemplate(
            renderTime(hass, {
                trigger: 'time',
                at: '12:00',
                weekday: ['mon', 'tue', 'wed', 'thu', 'fri'],
            }),
            '12:00 · Workdays',
        );
        assertTemplate(
            renderTime(hass, {
                trigger: 'time',
                at: '12:00',
                weekday: ['sat', 'sun'],
            }),
            '12:00 · Weekend',
        );
    });

    it('renders an entity-backed time', () => {
        const hass = createMockHass({
            entities: {
                'input_datetime.alarm': { name: 'Alarm time' },
            },
            states: {
                'input_datetime.alarm': {
                    entity_id: 'input_datetime.alarm',
                },
            },
        });

        assertTemplate(
            renderTime(hass, {
                trigger: 'time',
                at: {
                    entity_id: 'input_datetime.alarm',
                },
            }),
            `
            <ha-label dense data-entity-id=input_datetime.alarm>
                <ha-ripple></ha-ripple>
                <ha-state-icon slot="icon" .hass=[object Object] .stateObj=[object Object]></ha-state-icon>
                Alarm time
            </ha-label>
            `,
        );
    });

    it('renders after and before conditions that refer to entities', () => {
        const hass = createMockHass({
            entities: {
                'input_datetime.sunrise': { name: 'Sunrise time' },
                'input_datetime.sunset': { name: 'Sunset time' },
            },
            states: {
                'input_datetime.sunrise': {
                    entity_id: 'input_datetime.sunrise',
                },
                'input_datetime.sunset': {
                    entity_id: 'input_datetime.sunset',
                },
            },
        });

        assertTemplate(
            renderTime(hass, {
                condition: 'time',
                after: 'input_datetime.sunrise',
                before: 'input_datetime.sunset',
            }),
            `
            After
            <ha-label dense data-entity-id=input_datetime.sunrise>
                <ha-ripple></ha-ripple>
                <ha-state-icon slot="icon" .hass=[object Object] .stateObj=[object Object]></ha-state-icon>
                Sunrise time
            </ha-label>
            and Before
            <ha-label dense data-entity-id=input_datetime.sunset>
                <ha-ripple></ha-ripple>
                <ha-state-icon slot="icon" .hass=[object Object] .stateObj=[object Object]></ha-state-icon>
                Sunset time
            </ha-label>
            `,
        );
    });
});
