import { html } from 'lit';
import { RenderFn } from '../types';
import { formatFor } from '../utils/format.utils';

export const renderTemplate: RenderFn = (hass, data) => {
    return html`<code>{...}</code>${formatFor(data.for)}`;
};
