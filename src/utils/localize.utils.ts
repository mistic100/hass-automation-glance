import { HomeAssistant } from 'custom-card-helpers';
import { HassEntity } from 'home-assistant-js-websocket';
import en from '../translations/en.json';
import fr from '../translations/fr.json';
import { AutomationConfig, TYPE } from '../types';
import { debugLog, Deferred, listUsedDomains } from './misc.utils';

const LANGUAGES: Record<string, any> = {
    en,
    fr,
};

let _lang = navigator.language.slice(0, 2);

/**
 * Change the language
 */
export function setLang(lang: string) {
    _lang = LANGUAGES[lang] ? lang : 'en';
};

/**
 * Used to access translations specific to the card
 */
export function localize(key: string, params: Record<string, any> = {}): string {
    if ('count' in params) {
        key += params.count === 1 ? '.one' : '.other';
    }

    let translated = LANGUAGES[_lang][key] ?? LANGUAGES['en'][key] ?? key;

    Object.entries(params).forEach(([search, replace]) => {
        translated = translated.replace(new RegExp(`\\{${search}\\}`), replace);
    });

    return translated;
}

export function localizeWeekday(hass: HomeAssistant, weekday: string): string {
    const key = {
        mon: 'monday',
        tue: 'tuesday',
        wed: 'wednesday',
        thu: 'thursday',
        fri: 'friday',
        sat: 'saturday',
        sun: 'sunday',
    }[weekday];

    return hass.localize('ui.weekdays.' + key) ?? key;
}

export function localizeState(hass: HomeAssistant, state: string, entity: HassEntity): string {
    if (['unknown', 'unavailable'].includes(state)) {
        return hass.localize('state.default.' + state);
    }

    if (!entity) {
        return state;
    }

    const domain = entity.entity_id.split('.')[0];
    const deviceClass = entity.attributes?.device_class ?? '_';

    return hass.localize(`component.${domain}.entity_component.${deviceClass}.state.${state}`)
        || hass.localize(`component.${domain}.entity_component._.state.${state}`)
        || state;
}

// key1 = category, key2 = domain
const translationsDefered: Record<TYPE, Record<string, Deferred>> = {
    trigger: {},
    condition: {},
};

/**
 * Load triggers and conditions translations
 */
export async function loadTranslations(hass: HomeAssistant, automation: AutomationConfig, showConditions: boolean) {
    const toLoad: Record<TYPE, string[]> = {
        trigger: listUsedDomains(automation.triggers),
        condition: showConditions ? listUsedDomains(automation.conditions) : [],
    };

    const promises: Promise<any>[] = [];

    for (let [category, domains] of Object.entries(toLoad)) {
        for (const domain of domains) {
            if (translationsDefered[category as TYPE][domain]) {
                // the domain is already loading/loaded
                promises.push(translationsDefered[category as TYPE][domain].promise);
            } else {
                const promise = _loadTranslations(hass, category as TYPE, domain);
                promises.push(promise);
            }
        }
    }

    await Promise.all(promises);
}

async function _loadTranslations(hass: HomeAssistant, category: TYPE, domain: string): Promise<void> {
    const deferred = new Deferred();

    debugLog(`Load translations: ${category} ${domain}`);
    translationsDefered[category as TYPE][domain] = deferred;

    // @ts-ignore
    await hass.loadBackendTranslation(category + 's', domain);

    deferred.resolve();
}
