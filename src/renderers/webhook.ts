import { html, nothing } from 'lit';
import { RenderFn } from '../types';

export const renderWebhook: RenderFn = (hass, data) => {
    return html`
        <code>${data.webhook_id}</code>
        [${data.allowed_methods?.join(', ')}]
        ${data.local_only ? '(local)' : nothing}
    `;
};
