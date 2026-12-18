import { describe, it } from 'mocha';
import { renderEvent } from '../../src/renderers/event.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderEvent', () => {
    it('renders the event type in code markup', () => {
        assertTemplate(
            renderEvent(null!, {
                trigger: 'event',
                event_type: 'door_opened',
            }),
            '<code>door_opened</code>'
        );
    });
});
