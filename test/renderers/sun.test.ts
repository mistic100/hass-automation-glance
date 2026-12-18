import { describe, it } from 'mocha';
import { renderSun } from '../../src/renderers/sun.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderSun', () => {
    it('renders trigger names and offsets', () => {
        assertTemplate(
            renderSun(createMockHass(), {
                trigger: 'sun',
                event: 'sunrise',
                offset: { minutes: -5 },
            }),
            'Sunrise -00:05:00',
        );
    });

    it('renders both before and after condition offsets', () => {
        assertTemplate(
            renderSun(createMockHass(), {
                condition: 'sun',
                after: 'sunrise',
                after_offset: { minutes: 5 },
                before: 'sunset',
                before_offset: { minutes: -10 },
            }),
            'After Sunrise +00:05:00 and Before Sunset -00:10:00',
        );
    });
});
