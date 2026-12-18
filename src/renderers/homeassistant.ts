import { RenderFn } from '../types';

export const renderHomeAssistant: RenderFn = (hass, data) => {
    return data.event;
};
