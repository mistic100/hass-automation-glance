import { describe, it } from 'mocha';
import { renderConversation } from '../../src/renderers/conversation.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderConversation', () => {
    it('renders the command with guillemets', () => {
        assertTemplate(
            renderConversation(null!, {
                trigger: 'conversation',
                command: 'Turn on the lights',
            }),
            '« Turn on the lights »',
        );
    });
});
