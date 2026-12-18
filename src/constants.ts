// the few legacy triggers that are mapped to purpose specific triggers
export const MAPPED_TRIGGERS = ['calendar', 'zone'] as const;

// Icons for legacy triggers and conditions
export const ICONS: Record<string, string> = {
    _: 'mdi:robot',
    and: 'mdi:ampersand',
    not: 'mdi:not-equal-variant',
    or: 'mdi:gate-or',

    calendar: 'mdi:calendar',
    conversation: 'mdi:forum-outline',
    device: 'mdi:devices',
    event: 'mdi:gesture-double-tap',
    homeassistant: 'mdi:home-assistant',
    mqtt: 'mdi:swap-horizontal',
    numeric_state: 'mdi:numeric',
    state: 'mdi:state-machine',
    sun: 'mdi:weather-sunny',
    tag: 'mdi:nfc-variant',
    template: 'mdi:code-braces',
    time_pattern: 'mdi:av-timer',
    time: 'mdi:clock-outline',
    trigger: 'mdi:identifier',
    webhook: 'mdi:webhook',
    zone: 'mdi:map-marker-radius',
};
