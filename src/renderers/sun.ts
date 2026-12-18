import { RenderFn } from '../types';
import { formatOffset } from '../utils/format.utils';

// FIXME sould map to newer triggers
export const renderSun: RenderFn = (hass, data) => {
    let content = '';

    // for triggers
    if (data.trigger) {
        if (data.event) {
            content += hass.localize(`component.sun.triggers.${data.event}.name`);
            content += formatOffset(data.offset);
        }
    }

    // for conditions
    if (data.condition) {
        if (data.after) {
            content += hass.localize('ui.components.selectors.duration.offset.after') + ' ';
            content += hass.localize(`component.sun.triggers.${data.after}.name`);
            content += formatOffset(data.after_offset);
        }
        if (data.before) {
            if (data.after) {
                content += ` ${hass.localize('ui.common.and')} `;
            }
            content += hass.localize('ui.components.selectors.duration.offset.before') + ' ';
            content += hass.localize(`component.sun.triggers.${data.before}.name`);
            content += formatOffset(data.before_offset);
        }
    }

    return content;
};
