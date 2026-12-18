import { html, nothing } from 'lit';
import { RenderFn } from '../types';

export const renderMqtt: RenderFn = (hass, data) => {
    const topic = data.topic ?? data.options?.topic;
    const payload = data.payload ?? data.options?.payload;
    
    return html`
        <code>
            ${topic}
            ${payload ? html`[${payload}]` : nothing}
        </code>
    `;
};
