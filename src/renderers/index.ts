import { MAPPED_TRIGGERS } from '../constants';
import { MapperFn, RenderFn } from '../types';
import { localize } from '../utils/localize.utils';
import { mapCalendar } from './calendar';
import { renderConversation } from './conversation';
import { renderDevice } from './device';
import { renderEvent } from './event';
import { renderHomeAssistant } from './homeassistant';
import { renderMqtt } from './mqtt';
import { renderNumericState } from './numericState';
import { renderState } from './state';
import { renderSun } from './sun';
import { renderTag } from './tag';
import { renderTemplate } from './template';
import { renderTime } from './time';
import { renderTimePattern } from './timePattern';
import { renderTrigger } from './trigger';
import { renderWebhook } from './webhook';
import { mapZone } from './zone';

export const RENDERERS: Record<string, RenderFn> = {
    _: (hass, data) => localize('errors.unsupportedDomain', { domain: data.trigger ?? data.condition }),
    conversation: renderConversation,
    device: renderDevice,
    event: renderEvent,
    homeassistant: renderHomeAssistant,
    mqtt: renderMqtt,
    numeric_state: renderNumericState,
    state: renderState,
    sun: renderSun,
    tag: renderTag,
    template: renderTemplate,
    time_pattern: renderTimePattern,
    time: renderTime,
    trigger: renderTrigger,
    webhook: renderWebhook,
};

export const MAPPERS: Record<typeof MAPPED_TRIGGERS[number], MapperFn> = {
    calendar: mapCalendar,
    zone: mapZone,
};
