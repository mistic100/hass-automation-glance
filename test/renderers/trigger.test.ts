import { describe, it } from 'mocha';
import { renderTrigger } from '../../src/renderers/trigger.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderTrigger', () => {
    it('render the trigger id in a code block', () => {
        assertTemplate(
            renderTrigger(null!, {
                trigger: 'trigger',
                id: 'night',
            }),
            '<code>night</code>',
        );
    });

    it('removes the generated prefix from trigger IDs', () => {
        assertTemplate(
            renderTrigger(null!, {
                trigger: 'trigger',
                id: 'generated-42',
            }),
            '<code>42</code>',
        );
    });
});
