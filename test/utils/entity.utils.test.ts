import { describe, it } from 'mocha';
import assert from 'node:assert/strict';
import { getEntityName, loadDevices } from '../../src/utils/entity.utils.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';

describe('getEntityName', () => {
    it('prefers the entity registry name', () => {
        const hass = createMockHass({
            entities: {
                'light.kitchen': {
                    name: 'Registry name',
                    device_id: 'device-1',
                },
            },
            devices: {
                'device-1': { name: 'Device name' },
            },
            states: {
                'light.kitchen': {
                    attributes: { friendly_name: 'Friendly name' },
                },
            },
        });

        assert.equal(getEntityName(hass, 'light.kitchen'), 'Registry name');
    });

    it('falls back to the parent device name', () => {
        const hass = createMockHass({
            entities: {
                'light.kitchen': { device_id: 'device-1' },
            },
            devices: {
                'device-1': { name: 'Device name' },
            },
        });

        assert.equal(getEntityName(hass, 'light.kitchen'), 'Device name');
    });

    it('falls back to the state friendly name', () => {
        const hass = createMockHass({
            states: {
                'light.kitchen': {
                    attributes: { friendly_name: 'Friendly name' },
                },
            },
        });

        assert.equal(getEntityName(hass, 'light.kitchen'), 'Friendly name');
    });

    it('returns the localized unknown-entity message when no name is available', () => {
        assert.equal(
            getEntityName(createMockHass(), 'light.missing'),
            'Unknown entity "light.missing"',
        );
    });

    it('resolves registry IDs through loaded device entities', async () => {
        const hass = createMockHass({
            entities: {
                'sensor.temperature': { name: 'Temperature' },
            },
            callWS: async <T>() => [{
                id: '543f6ab4a97e621281708ca3b95b8bc4',
                entity_id: 'sensor.temperature',
                device_id: '31a29cea7f0c852fb75808833b7e2b24',
            }] as T,
        });

        await loadDevices(hass, {
            id: 'automation.test',
            description: '',
            triggers: [{ trigger: 'device', device_id: '31a29cea7f0c852fb75808833b7e2b24' }],
            conditions: [],
        });

        assert.equal(getEntityName(hass, '543f6ab4a97e621281708ca3b95b8bc4'), 'Temperature');
    });
});
