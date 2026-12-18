import { describe, it } from 'mocha';
import { renderTag } from '../../src/renderers/tag.ts';
import { loadTags } from '../../src/utils/entity.utils.ts';
import { createMockHass } from '../test-utils/mock-hass.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderTag', () => {
    it('renders a tag name loaded from Home Assistant', async () => {
        const hass = createMockHass({
            callWS: async <T>() => [{ id: 'tag-1', name: 'Garden' }] as T,
        });

        await loadTags(hass, {
            id: 'automation.test',
            description: '',
            triggers: [{ trigger: 'tag', tag_id: 'tag-1' }],
            conditions: [],
        });

        assertTemplate(
            renderTag(hass, {
                trigger: 'tag',
                tag_id: 'tag-1',
            }),
            '<code>Garden</code>'
        );
    });
});
