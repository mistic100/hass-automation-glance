import { html } from 'lit';
import { RenderFn, ThresholdValue } from '../types';
import { getEntityName } from '../utils/entity.utils';
import { formatFor, formatOffset } from '../utils/format.utils';
import { castArray } from '../utils/misc.utils';

export const renderGeneric: RenderFn = (hass, data) => {
    const content: Array<ReturnType<typeof html> | string> = [];

    if (data.trigger) {
        const [domain, event] = data.trigger.split('.');
        content.push(hass.localize(`component.${domain}.triggers.${event}.name`));
    }

    if (data.condition) {
        const [domain, event] = data.condition.split('.');
        content.push(hass.localize(`component.${domain}.conditions.${event}.name`));
    }

    if (data.options?.offset) {
        content.push(formatOffset(data.options.offset, data.options.offset_type === 'before'));
    }

    if (data.options?.threshold) {
        content.push(` · `);

        const formatValue = (val: ThresholdValue): string => {
            switch (val?.active_choice) {
                case 'number':
                    return val.number + (val.unit_of_measurement ?? '');
                case 'entity':
                    return getEntityName(hass, val.entity!);
                default:
                    return val?.active_choice ?? '';
            }
        };

        switch (data.options.threshold.type) {
            case 'above':
            case 'below':
                content.push(hass.localize('ui.components.selectors.numeric_threshold.row_label.' + data.options.threshold.type, {
                    value: formatValue(data.options.threshold.value!),
                }));
                break;
            case 'between':
            case 'outside':
                content.push(hass.localize('ui.components.selectors.numeric_threshold.row_label.' + data.options.threshold.type, {
                    from: formatValue(data.options.threshold.value_min!),
                    to: formatValue(data.options.threshold.value_max!),
                }));
                break;
            default:
                content.push(data.options.threshold.type);
                break;
        }
    }

    if (data.options?.for) {
        content.push(formatFor(data.options.for));
    }

    if (data.options?.zone) {
        content.push(` ·  ${castArray(data.options.zone).map(zone => getEntityName(hass, zone)).join(', ')}`);
    }

    if (data.options?.option) {
        content.push(` (${castArray(data.options.option).join(', ')})`);
    }

    if (data.options?.hvac_mode) {
        content.push(` (${castArray(data.options.hvac_mode).join(', ')})`);
    }

    if (data.options?.event_type) {
        content.push(...castArray(data.options.event_type).map(e => html` <code>[${e}]</code>`));
    }

    return content;
};
