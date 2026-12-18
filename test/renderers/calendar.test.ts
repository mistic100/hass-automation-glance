import { describe, it } from 'mocha';
import assert from 'node:assert/strict';
import { mapCalendar } from '../../src/renderers/calendar.ts';

describe('mapCalendar', () => {
    it('maps calendar triggers to standard triggers', () => {
        assert.deepEqual(
            mapCalendar(null!, {
                trigger: 'calendar',
                event: 'end',
                entity_id: 'calendar.family',
            }),
            {
                trigger: 'calendar.event_ended',
                alias: undefined,
                target: { entity_id: 'calendar.family' },
                options: { offset: undefined },
            }
        );

        assert.deepEqual(
            mapCalendar(null!, {
                trigger: 'calendar',
                event: 'start',
                alias: 'my alias',
                entity_id: 'calendar.family',
                offset: '-00:05:00',
            }),
            {
                trigger: 'calendar.event_started',
                alias: 'my alias',
                target: { entity_id: 'calendar.family' },
                options: { offset: '-00:05:00' },
            }
        );
    });
});
