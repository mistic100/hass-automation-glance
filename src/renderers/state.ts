import { html } from 'lit';
import { RenderFn } from '../types';
import { getEntityName, isEntityId } from '../utils/entity.utils';
import { formatFor } from '../utils/format.utils';
import { localizeState } from '../utils/localize.utils';
import { castArray } from '../utils/misc.utils';

const STATE_ICON_SIZE = '--mdc-icon-size: 14px;';
const ICON_ARROW = html`<ha-icon icon="mdi:arrow-right-bold" style="${STATE_ICON_SIZE}"></ha-icon>`;
const ICON_STAR = html`<ha-icon icon="mdi:star-outline" style="${STATE_ICON_SIZE}"></ha-icon>`;

export const renderState: RenderFn = (hass, data) => {
    const entity = hass.states[castArray(data.entity_id)[0]!];

    const localizeStates = (states: string | string[]) => {
        return castArray(states)
            .map(state => localizeState(hass, state, entity))
            .join(', ');
    };

    const content: Array<ReturnType<typeof html> | string> = [];

    if (data.attribute) {
        content.push(html`<code>[${data.attribute}]</code> `);
    }

    // for triggers
    if (data.trigger) {
        if (data.from) {
            content.push(localizeStates(data.from));
        } else if (data.not_from) {
            content.push(html`<del>${localizeStates(data.not_from)}</del>`);
        } else {
            content.push(ICON_STAR);
        }

        content.push(ICON_ARROW);
        
        if (data.to) {
            content.push(localizeStates(data.to));
        } else if (data.not_to) {
            content.push(html`<del>${localizeStates(data.not_to)}</del>`);
        } else {
            content.push(ICON_STAR);
        }
    }

    // for conditions
    if (data.condition) {
        if (data.state) {
            content.push(
                castArray(data.state).map(state => {
                    if (isEntityId(state)) {
                        return getEntityName(hass, state);
                    } else {
                        return localizeState(hass, state, entity);
                    }
                }).join(', ')
            );
        }
    }

    if (data.for) {
        content.push(formatFor(data.for));
    }

    return content;
};
