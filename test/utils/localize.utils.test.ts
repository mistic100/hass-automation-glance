import type { HassEntity } from 'home-assistant-js-websocket';
import { afterEach, describe, it } from 'mocha';
import assert from 'node:assert/strict';
import en from '../../src/translations/en.json';
import {
    localize,
    localizeState,
    localizeWeekday,
    setLang,
} from '../../src/utils/localize.utils.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';

afterEach(() => {
    setLang('en');
});

describe('localize', () => {
    it('translates keys and interpolates parameters', () => {
        assert.equal(localize('triggers.for', { for: '00:05:00' }), 'for 00:05:00');
    });

    it('selects singular and plural translation variants', () => {
        assert.equal(
            localize('conditions.group.and', { count: 1 }),
            'If 1 condition matches',
        );
        assert.equal(
            localize('conditions.group.and', { count: 2 }),
            'If all 2 conditions match',
        );
    });

    it('uses the selected language and falls back to the key for missing translations', () => {
        setLang('fr');
        assert.equal(localize('triggers.for', { for: '00:05:00' }), 'pendant 00:05:00');
        assert.equal(localize('missing.translation'), 'missing.translation');
    });

    it('fallsback to english on missing translation', () => {
        setLang('fr');
        (en as any)['test.message'] = 'This is a test message';
        assert.equal(localize('test.message'), 'This is a test message');
    })
});

describe('localizeWeekday', () => {
    it('localizes a weekday through Home Assistant', () => {
        assert.equal(localizeWeekday(createMockHass(), 'mon'), 'Monday');
    });
});

describe('localizeState', () => {
    const entity = (entityId: string, deviceClass?: string): HassEntity => ({
        entity_id: entityId,
        state: '',
        last_changed: '',
        last_updated: '',
        attributes: deviceClass ? { device_class: deviceClass } : {},
        context: { id: '', user_id: null, parent_id: null },
    });

    it('localizes unknown and unavailable states without an entity', () => {
        const hass = createMockHass({
            localize: key => ({
                'state.default.unknown': 'Unknown',
                'state.default.unavailable': 'Unavailable',
            }[key] ?? key),
        });

        assert.equal(localizeState(hass, 'unknown', undefined!), 'Unknown');
        assert.equal(localizeState(hass, 'unavailable', undefined!), 'Unavailable');
    });

    it('returns the original state when no entity is available', () => {
        assert.equal(localizeState(createMockHass(), 'active', undefined!), 'active');
    });

    it('uses the entity domain and device class to localize a state', () => {
        const hass = createMockHass({
            localize: key => key === 'component.sensor.entity_component.battery.state.charging'
                ? 'Charging'
                : '',
        });

        assert.equal(
            localizeState(hass, 'charging', entity('sensor.battery', 'battery')),
            'Charging',
        );
    });

    it('falls back to the generic entity state translation', () => {
        const hass = createMockHass({
            localize: key => key === 'component.sensor.entity_component._.state.on'
                ? 'On'
                : '',
        });

        assert.equal(localizeState(hass, 'on', entity('sensor.switch', 'switch')), 'On');
    });

    it('returns the original state when neither entity translation exists', () => {
        const hass = createMockHass({ localize: () => '' });

        assert.equal(localizeState(hass, 'custom', entity('sensor.status')), 'custom');
    });
});
