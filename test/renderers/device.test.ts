import { describe, it } from 'mocha';
import { renderDevice } from '../../src/renderers/device.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderDevice', () => {
    it('renders the entity name and trigger type', () => {
        const hass = createMockHass({
            entities: { 'sensor.targets': { name: 'Targets' } },
            devices: { 'device-1': { name: 'Kitchen sensor' } },
        });

        assertTemplate(
            renderDevice(hass, {
                trigger: 'device',
                entity_id: 'sensor.targets',
                device_id: 'device-1',
                type: 'changed',
            }),
            `
            <ha-label dense>Targets</ha-label>
            changed
            `
        );
    });

    it('renders the device name and trigger type', () => {
        const hass = createMockHass({
            devices: { 'device-1': { name: 'Kitchen sensor' } },
        });

        assertTemplate(
            renderDevice(hass, {
                trigger: 'device',
                device_id: 'device-1',
                type: 'motion',
            }),
            `
            <ha-label dense>Kitchen sensor</ha-label>
            motion
            `
        );
    });
});
