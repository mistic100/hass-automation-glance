import { describe, it } from 'mocha';
import assert from 'node:assert/strict';
import { mapZone } from '../../src/renderers/zone.ts';

describe('mapZone', () => {
    it('maps zone entry and exit triggers', () => {
        assert.deepEqual(
            mapZone(null!, {
                trigger: 'zone',
                event: 'enter',
                entity_id: 'person.boy',
                zone: 'zone.home',
            }),
            {
                trigger: 'zone.entered',
                alias: undefined,
                target: { entity_id: 'person.boy' },
                options: { zone: 'zone.home' },
            }
        );

        assert.deepEqual(
            mapZone(null!, {
                trigger: 'zone',
                event: 'leave',
                alias: 'my alias',
                entity_id: 'person.boy',
                zone: 'zone.home',
            }),
            {
                trigger: 'zone.left',
                alias: 'my alias',
                target: { entity_id: 'person.boy' },
                options: { zone: 'zone.home' },
            }
        );
    });


    it('maps zone conditions', () => {
        assert.deepEqual(
            mapZone(null!, {
                condition: 'zone',
                alias: 'my alias',
                entity_id: 'person.boy',
                zone: 'zone.home',
            }),
            {
                condition: 'zone.in_zone',
                alias: 'my alias',
                target: { entity_id: 'person.boy' },
                options: { zone: 'zone.home' },
            }
        );
    });
});
