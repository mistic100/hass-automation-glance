import { html } from 'lit';
import { RenderFn } from '../types';
import { getEntityName, unknownEntity } from '../utils/entity.utils';

export const renderDevice: RenderFn = (hass, data) => {
    let label: string | null;
    if (typeof data.entity_id === 'string') {
        label = getEntityName(hass, data.entity_id);
    } else {
        label = hass.devices?.[data.device_id]?.name ?? unknownEntity(data.device_id);
    }

    return html`
        <ha-label dense>${label}</ha-label>
        ${data.type}
    `;
};
