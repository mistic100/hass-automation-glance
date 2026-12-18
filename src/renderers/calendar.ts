import { MapperFn } from '../types';

export const mapCalendar: MapperFn = (hass, data) => {
    // remaps to new triggers
    return {
        trigger: `calendar.event_${data.event}ed`,
        alias: data.alias,
        target: {
            entity_id: data.entity_id,
        },
        options: {
            offset: data.offset,
        },
    };
};
