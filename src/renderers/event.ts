import { html } from 'lit';
import { RenderFn } from '../types';

export const renderEvent: RenderFn = (hass, data) => {
    return html`<code>${data.event_type}</code>`;
};
