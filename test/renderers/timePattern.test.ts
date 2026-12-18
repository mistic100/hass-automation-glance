import { describe, it } from 'mocha';
import { renderTimePattern } from '../../src/renderers/timePattern.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderTimePattern', () => {
    it('renders wildcard defaults for unspecified fields', () => {
        assertTemplate(
            renderTimePattern(null!, {
                trigger: 'time_pattern',
                hours: 2,
                seconds: 15,
            }),
            '<code>2 * 15</code>'
        );
    });
});
