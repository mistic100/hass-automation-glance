import { describe, it } from 'mocha';
import { renderHomeAssistant } from '../../src/renderers/homeassistant.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderHomeAssistant', () => {
    it('renders the Home Assistant event', () => {
        assertTemplate(
            renderHomeAssistant(null!, {
                trigger: 'homeassistant',
                event: 'start',
            }),
            'start',
        );
    });
});
