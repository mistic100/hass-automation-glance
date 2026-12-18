import { html } from 'lit';
import { RenderFn } from '../types';
import { getEntityName, isEntityId } from '../utils/entity.utils';
import { formatFor } from '../utils/format.utils';

export const renderNumericState: RenderFn = (hass, data) => {
    const content: Array<ReturnType<typeof html> | string> = [];

    if (data.attribute) {
        content.push(html`<code>[${data.attribute}]</code> `);
    }
    if (data.value_template) {
        content.push(html`<code>{...}</code> `);
    }

    if ('above' in data) {
        let value: string;
        if (isEntityId(data.above)) {
            value = getEntityName(hass, data.above);
        } else {
            value = data.above;
        }
        content.push(hass.localize('ui.components.selectors.numeric_threshold.row_label.above', { value }));
    }
    if ('below' in data) {
        if ('above' in data) {
            content.push(` ${hass.localize('ui.common.and')} `);
        }
        let value: string;
        if (isEntityId(data.below)) {
            value = getEntityName(hass, data.below);
        } else {
            value = data.below;
        }
        content.push(hass.localize('ui.components.selectors.numeric_threshold.row_label.below', { value }));
    }

    if (data.for) {
        content.push(formatFor(data.for));
    }

    return content;
};
