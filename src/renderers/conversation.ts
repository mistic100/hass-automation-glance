import { RenderFn } from '../types';

export const renderConversation: RenderFn = (hass, data) => {
    return `« ${data.command} »`;
};
