import { html } from 'lit';
import { RenderFn } from '../types';
import { entityLabel, isEntityId } from '../utils/entity.utils';
import { formatOffset } from '../utils/format.utils';
import { localize, localizeWeekday } from '../utils/localize.utils';
import { castArray } from '../utils/misc.utils';

const WORKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri'];
const WEEKEND = ['sat', 'sun'];
const WEEK = [...WORKDAYS, ...WEEKEND];

function weekdaysEqual(array1: string[], array2: string[]): boolean {
    return [...array1].sort().toString() === [...array2].sort().toString();
}

export const renderTime: RenderFn = (hass, trigger) => {
    const content: Array<ReturnType<typeof html> | string> = [];

    // for triggers
    if (trigger.at) {
        if (typeof trigger.at === 'object') {
            content.push(entityLabel(hass, trigger.at.entity_id));
            content.push(formatOffset(trigger.at.offset));
        } else if (isEntityId(trigger.at)) {
            content.push(entityLabel(hass, trigger.at));
        } else {
            content.push(trigger.at);
        }
    }

    // for conditions
    if (trigger.after) {
        content.push(hass.localize('ui.components.selectors.duration.offset.after') + ' ');
        if (isEntityId(trigger.after)) {
            content.push(entityLabel(hass, trigger.after));
        } else {
            content.push(trigger.after);
        }
    }
    if (trigger.before) {
        if (trigger.after) {
            content.push(` ${hass.localize('ui.common.and')} `);
        }
        content.push(hass.localize('ui.components.selectors.duration.offset.before') + ' ');
        if (isEntityId(trigger.before)) {
            content.push(entityLabel(hass, trigger.before));
        } else {
            content.push(trigger.before);
        }
    }

    if (trigger.weekday) {
        const weekdays = castArray(trigger.weekday);
        if (weekdaysEqual(weekdays, WORKDAYS)) {
            content.push(` · ${localize('triggers.time.workdays')}`);
        } else if (weekdaysEqual(weekdays, WEEKEND)) {
            content.push(` · ${localize('triggers.time.weekend')}`);
        } else if (!weekdaysEqual(weekdays, WEEK)) {
            content.push(` · ${castArray(trigger.weekday)
                .map(weekday => localizeWeekday(hass, weekday))
                .join(', ')}`);
        }
    }

    return content;
};
