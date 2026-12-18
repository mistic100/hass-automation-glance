import { html } from 'lit';
import { RenderFn } from '../types';

export const renderTrigger: RenderFn = (hass, data) => {
    return html`<code>${data.id.replace('generated-', '')}</code>`;
};
