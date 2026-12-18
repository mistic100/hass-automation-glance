import { HomeAssistant } from 'custom-card-helpers';
import { html } from 'lit';

export type TYPE = 'trigger' | 'condition';

export type AutomationGlanceConfig = {
    entity: string[];
    title?: string;
    showConditions?: boolean;
    showConditionStatus?: boolean;
    showDescription?: boolean;
    showId?: boolean;
    showLabels?: boolean;
    showToggle?: boolean;
    showTooltip?: boolean;
    tap_action?: 'more-info' | 'edit';
};

export type ThresholdValue = {
    active_choice: 'number' | 'entity';
    number?: number;
    unit_of_measurement?: string;
    entity?: string;
};

type AutomationTriggerOptions = {
    offset?: { days?: number, hours?: number, minutes?: number, seconds?: number };
    offset_type?: 'before' | 'after';
    threshold?: {
        type: string;
        value?: ThresholdValue;
        value_min?: ThresholdValue;
        value_max?: ThresholdValue;
    };
    for?: { hours?: number, minutes?: number, seconds?: number };
    zone?: string | string[];
    option?: string | string[];
    event_type?: string | string[];
    hvac_mode?: string | string[];

    // mqtt
    topic?: string;
    payload?: string;
};

type AutomationTriggerTarget = {
    area_id?: string | string[];
    label_id?: string | string[];
    entity_id?: string | string[];
    device_id?: string | string[];
};

export type AutomationTrigger = {
    trigger: string;
    enabled?: boolean;
    alias?: string;
    entity_id?: string | string[];
    target?: AutomationTriggerTarget;
    options?: AutomationTriggerOptions;
    [K: string]: any;
};

export type AutomationCondition = {
    condition: string;
    enabled?: boolean;
    alias?: string;
    entity_id?: string | string[];
    target?: AutomationTriggerTarget;
    options?: AutomationTriggerOptions;
    conditions?: AutomationCondition[];
    [K: string]: any;
};

export type AutomationConfig = {
    id: string;
    description: string;
    triggers: AutomationTrigger[];
    conditions: AutomationCondition[];
};

export type RenderFn<T = AutomationTrigger | AutomationCondition> = (hass: HomeAssistant, data: T) 
    => string | ReturnType<typeof html> | Array<ReturnType<typeof html> | string>;

export type MapperFn<T = AutomationTrigger | AutomationCondition> = (hass: HomeAssistant, data: T) => T;
