import type {
    DeviceRegistryEntry,
    EntityRegistryDisplayEntry,
    HomeAssistant,
} from 'custom-card-helpers';
import type { HassEntity } from 'home-assistant-js-websocket';

const localizations: Record<string, string> = {
    'component.sensor.conditions.is_state.name': 'is in state',
    'component.sensor.triggers.changed.name': 'changed',
    'component.sun.triggers.sunrise.name': 'Sunrise',
    'component.sun.triggers.sunset.name': 'Sunset',
    'component.sensor.entity_component._.state.off': 'Off',
    'component.sensor.entity_component._.state.on': 'On',
    'state.default.unavailable': 'Unavailable',
    'ui.components.selectors.duration.offset.after': 'After',
    'ui.components.selectors.duration.offset.before': 'Before',
    'ui.components.selectors.numeric_threshold.row_label.above': 'above {value}',
    'ui.components.selectors.numeric_threshold.row_label.below': 'below {value}',
    'ui.components.selectors.numeric_threshold.row_label.between': 'between {from} and {to}',
    'ui.components.selectors.numeric_threshold.row_label.outside': 'outside {from} and {to}',
    'ui.common.and': 'and',
    'ui.weekdays.monday': 'Monday',
    'ui.weekdays.tuesday': 'Tuesday',
    'ui.weekdays.wednesday': 'Wednesday',
    'ui.weekdays.thursday': 'Thursday',
    'ui.weekdays.friday': 'Friday',
    'ui.weekdays.saturday': 'Saturday',
    'ui.weekdays.sunday': 'Sunday',
};

type MockHassOverrides = Partial<Omit<HomeAssistant, 'entities' | 'devices' | 'states'>> & {
    entities?: Record<string, Partial<EntityRegistryDisplayEntry>>;
    devices?: Record<string, Partial<DeviceRegistryEntry>>;
    states?: Record<string, Partial<HassEntity>>;
};

export function createMockHass(overrides: MockHassOverrides = {}): HomeAssistant {
    return {
        entities: {},
        devices: {},
        states: {},
        localize: (key, ...args) => {
            let translation = localizations[key] ?? key;
            const params = args[0];
            if (params && typeof params === 'object') {
                for (const [name, value] of Object.entries(params)) {
                    translation = translation.replace(`{${name}}`, String(value));
                }
            }
            return translation;
        },
        ...overrides,
    } as HomeAssistant;
}
