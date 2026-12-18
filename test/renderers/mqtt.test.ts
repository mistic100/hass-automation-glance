import { describe, it } from 'mocha';
import { renderMqtt } from '../../src/renderers/mqtt.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderMqtt', () => {
    it('renders a topic and payload', () => {
        assertTemplate(
            renderMqtt(null!, {
                trigger: 'mqtt',
                topic: 'home/door',
                payload: 'OPEN',
            }),
            `
            <code>
                home/door
                [OPEN]
            </code>
            `
        );
    });

    it('reads topic and payload from options', () => {
        assertTemplate(
            renderMqtt(null!, {
                trigger: 'mqtt',
                options: { topic: 'home/window', payload: 'CLOSED' },
            }),
            `
            <code>
                home/window
                [CLOSED]
            </code>
            `
        );
    });
});
