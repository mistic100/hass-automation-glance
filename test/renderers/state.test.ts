import { describe, it } from 'mocha';
import { renderState } from '../../src/renderers/state.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

const star = '<ha-icon icon="mdi:star-outline" style="--mdc-icon-size: 14px;"></ha-icon>';
const arrow = '<ha-icon icon="mdi:arrow-right-bold" style="--mdc-icon-size: 14px;"></ha-icon>';

describe('renderState', () => {
    const hass = createMockHass({
        entities: {
            'sensor.status': { name: 'Status' },
            'sensor.reference': { name: 'Reference' },
        },
        states: {
            'sensor.status': {
                entity_id: 'sensor.status',
                attributes: {},
            },
        },
    });

    it('renders localized state transitions, attribute, and duration', () => {
        assertTemplate(
            renderState(hass, {
                trigger: 'state',
                entity_id: 'sensor.status',
                attribute: 'mode',
                from: 'off',
                to: 'on',
                for: { minutes: 5 },
            }),
            `<code>[mode]</code> Off${arrow}On for 00:05:00`,
        );
    });

    [
        {
            description: 'renders wildcards when from and to are null',
            states: { from: null, to: null },
            expected: `${star}${arrow}${star}`,
        },
        {
            description: 'renders a from state and a wildcard destination',
            states: { from: 'off', to: null },
            expected: `Off${arrow}${star}`,
        },
        {
            description: 'renders a wildcard source and a to state',
            states: { from: null, to: 'on' },
            expected: `${star}${arrow}On`,
        },
        {
            description: 'renders multiple destination states',
            states: { from: null, to: ['on', 'off'] },
            expected: `${star}${arrow}On, Off`,
        },
        {
            description: 'renders multiple source states and a wildcard destination',
            states: { from: ['on', 'off'], to: null },
            expected: `On, Off${arrow}${star}`,
        },
        {
            description: 'renders a negated unavailable source and wildcard destination',
            states: { not_from: 'unavailable', to: null },
            expected: `<del>Unavailable</del>${arrow}${star}`,
        },
        {
            description: 'renders a wildcard source and negated unavailable destination',
            states: { from: null, not_to: 'unavailable' },
            expected: `${star}${arrow}<del>Unavailable</del>`,
        },
    ].forEach(({ description, states, expected }) => {
        it(description, () => {
            assertTemplate(
                renderState(hass, {
                    trigger: 'state',
                    entity_id: 'sensor.status',
                    ...states,
                }),
                expected,
            );
        });
    });

    it('renders condition states that refer to another entity', () => {
        assertTemplate(
            renderState(hass, {
                condition: 'state',
                entity_id: 'sensor.status',
                state: ['sensor.reference', 'off'],
            }),
            'Reference, Off',
        );
    });
});
