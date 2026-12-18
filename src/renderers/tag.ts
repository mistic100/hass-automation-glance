import { html } from 'lit';
import { RenderFn } from '../types';
import { getTag, unknownEntity } from '../utils/entity.utils';

export const renderTag: RenderFn = (hass, data) => {
    return html`<code>${getTag(data.tag_id)?.name ?? unknownEntity(data.tag_id)}</code>`;
};
