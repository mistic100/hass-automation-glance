import { describe, it } from 'mocha';
import { renderTemplate } from '../../src/renderers/template.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderTemplate', () => {
    it('renders the template indicator and duration', () => {
        assertTemplate(
            renderTemplate(createMockHass(), {
                trigger: 'template',
                for: { seconds: 10 },
            }),
            '<code>{...}</code> for 00:00:10',
        );
    });
});
