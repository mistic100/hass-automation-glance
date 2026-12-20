import type { HomeAssistant } from 'custom-card-helpers';
import { html, nothing } from 'lit';
import { AutomationConfig } from '../types';
import { localize } from './localize.utils';
import { debugLog, Deferred } from './misc.utils';

let entityIdByHexId: Record<string, string>;
let labels: Record<string, HaLabel>;
let tags: Record<string, HaTag>;

let entitiesDefered: Deferred | null = null;
let labelsDefered: Deferred | null = null;
let tagsDefered: Deferred | null = null;

/**
 * Load all entities and store a mapping deviceId => entityId
 * Executed once
 */
export async function loadDevices(hass: HomeAssistant, automation: AutomationConfig) {
    if (entitiesDefered) {
        await entitiesDefered.promise;
        return;
    }

    if (!automation.triggers.some(trigger => trigger.device_id)) {
        return;
    }
    
    debugLog('Load entities registry');

    entitiesDefered = new Deferred();

    entityIdByHexId = (await hass.callWS<any[]>({
        type: 'config/entity_registry/list',
    }))
        .filter(entity => entity.device_id)
        .reduce((acc: any, entity: any) => ({
            ...acc,
            [entity.id]: entity.entity_id,
        }), {});

    entitiesDefered.resolve();
}

export async function loadLabels(hass: HomeAssistant, automation: AutomationConfig, entityId: string, showLabels: boolean) {
    if (labelsDefered) {
        await labelsDefered.promise
        return;
    }

    if (!automation.triggers.some(trigger => trigger.target?.label_id)
        && !(showLabels && hass.entities?.[entityId]?.labels?.length)) {
        return;
    }

    debugLog('Load labels');

    labelsDefered = new Deferred();

    labels = (await hass.callWS<any>({
        type: "config/label_registry/list",
    }))
        .reduce((acc: any, label: any) => ({
            ...acc,
            [label.label_id]: label
        }), {});

    labelsDefered.resolve();
}

export function getLabel(labelId: string): HaLabel | null {
    return labels?.[labelId] ?? null;
}

export async function loadTags(hass: HomeAssistant, automation: AutomationConfig) {
    if (tagsDefered) {
        await tagsDefered.promise;
        return;
    }

    if (!automation.triggers.some(trigger => trigger.tag_id)) {
        return;
    }

    debugLog('Load tags');

    tagsDefered = new Deferred();

    tags = (await hass.callWS<any>({
        type: "tag/list",
    }))
        .reduce((acc: any, tag: any) => ({
            ...acc,
            [tag.id]: tag
        }), {});

    tagsDefered.resolve();
}

export function getTag(tagId: string): HaTag | null {
    return tags?.[tagId] ?? null;
}

/**
 * Returns the name of entity
 * - name from entity registry
 * - name from device registry
 * - friendly_name from state
 * - lookup in entities map if UID instead of standard id
 */
export function getEntityName(hass: HomeAssistant, entityId: string): string {
    if (isEntityId(entityId)) {
        const entity = hass.entities?.[entityId];
        const state = hass.states?.[entityId];

        // the direct entity name
        if (entity?.name) {
            return entity.name;
        }
        // try in the state
        if (state?.attributes?.friendly_name) {
            return state.attributes.friendly_name;
        }
        // fallback to the parent device name
        if (entity?.device_id) {
            const device = hass.devices?.[entity.device_id];
            if (device?.name) {
                return device.name;
            }
        }
    } else if (entityId && entityIdByHexId?.[entityId]) {
        return getEntityName(hass, entityIdByHexId[entityId]);
    }

    return unknownEntity(entityId);
}

/**
 * Checks if the input looks like an entity id (two parts with dot separator)
 */
export function isEntityId(val: any): boolean {
    return typeof val === 'string' && val.split('.').length === 2;
}

/**
 * Returns the "unknown entity message"
 */
export function unknownEntity(id: string): string {
    return localize('errors.unknownEntity', { entity: id });
}

/**
 * Returns a small badge for an entity
 */
export function entityLabel(hass: HomeAssistant, entityId: string) {
    return html`
        <ha-label dense data-entity-id=${entityId}>
            <ha-ripple></ha-ripple>
            <ha-state-icon slot="icon" .hass=${hass} .stateObj=${hass.states[entityId]}></ha-state-icon>
            ${getEntityName(hass, entityId)}
        </ha-label>
    `;
}

export function genericLabel(name: string, icon?: string, color?: string) {
    return html`
        <ha-label dense .color=${color}>
            ${icon ? html`<ha-icon slot="icon" .icon=${icon}></ha-icon>` : nothing}
            ${name}
        </ha-label>
    `;
}
