import { html } from 'lit';
import { RenderFn } from '../types';

export const renderTimePattern: RenderFn = (hass, trigger) => {
    return html`<code>${trigger.hours ?? '*'} ${trigger.minutes ?? '*'} ${trigger.seconds ?? '*'}</code>`;
};
