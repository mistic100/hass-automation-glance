import { MapperFn } from '../types';

export const mapZone: MapperFn = (hass, data) => {
    // remaps to new triggers
    if (data.trigger) {
        return {
            trigger: `zone.${data.event === 'enter' ? 'entered' : 'left'}`,
            alias: data.alias,
            target: {
                entity_id: data.entity_id,
            },
            options: {
                zone: data.zone,
            },
        };
    } else {
        return {
            condition: 'zone.in_zone',
            alias: data.alias,
            target: {
                entity_id: data.entity_id,
            },
            options: {
                zone: data.zone,
            },
        };
    }
};
