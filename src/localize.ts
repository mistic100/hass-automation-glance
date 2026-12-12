import { HomeAssistant, LocalizeFunc, Resources } from 'custom-card-helpers';
import { HassEntity } from 'home-assistant-js-websocket';
import IntlMessageFormat from 'intl-messageformat';
import en from './translations/en.json';
import fr from './translations/fr.json';
import { AutomationConfig } from './types';
import { listConditionsDomains, listTriggerDomains } from './utils';

const languages: Record<string, any> = {
    en,
    fr,
};

let _cache = {};
let _lang = navigator.language.slice(0, 2);
let _localize = computeLocalize(_cache, _lang, languages);

export function setLang(lang: string) {
    if (!languages[lang]) {
        lang = 'en';
    }
    if (_lang !== lang) {
        _lang = lang;
        _localize = computeLocalize(_cache, _lang, languages);
    }
};

/**
 * Used to access translations specific to the card
 */
export function localize(key: string, params: Record<string, any> = {}): string {
    return _localize(key, params);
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

type CAT = 'trigger' | 'condition';

const loadedTranslations: Record<CAT, Record<string, boolean>> = {
    trigger: {},
    condition: {},
};

/**
 * Load triggers and conditions translations
 */
export async function loadTranslations(hass: HomeAssistant, automation: AutomationConfig, showConditions: boolean) {
    const toLoad: Record<CAT, string[]> = {
        trigger: [],
        condition: [],
    };

    toLoad.trigger = listTriggerDomains(automation.triggers).filter(domain => !loadedTranslations.trigger[domain]);
    if (showConditions) {
        toLoad.condition = listConditionsDomains(automation.conditions).filter(domain => !loadedTranslations.condition[domain]);
    }

    for (let [category, integrations] of Object.entries(toLoad)) {
        if (integrations.length) {
            // console.log(`Load translations ${category} ${integrations}`);

            for (const integration of integrations) {
                // @ts-ignore
                await hass.loadBackendTranslation(category + 's', integration);
                loadedTranslations[category as CAT][integration] = true;
            }
        }
    }
}

// https://github.com/custom-cards/custom-card-helpers/blob/master/src/translations/localize.ts
// custom-card-helpers does not export it for some reason...

interface FormatType {
    [format: string]: any;
}

interface FormatsType {
    number: FormatType;
    date: FormatType;
    time: FormatType;
}

function computeLocalize(
    cache: any,
    language: string,
    resources: Resources,
    formats?: FormatsType
): LocalizeFunc {
    // Everytime any of the parameters change, invalidate the strings cache.
    cache._localizationCache = {};

    return (key, ...args) => {
        if (!key || !resources || !language || !resources[language]) {
            return "";
        }

        // Cache the key/value pairs for the same language, so that we don't
        // do extra work if we're just reusing strings across an application.
        const translatedValue = resources[language][key];

        if (!translatedValue) {
            return "";
        }

        const messageKey = key + translatedValue;
        let translatedMessage = cache._localizationCache[messageKey] as
            | IntlMessageFormat
            | undefined;

        if (!translatedMessage) {
            try {
                translatedMessage = new IntlMessageFormat(
                    translatedValue,
                    language,
                    formats
                );
            } catch (err: any) {
                return "Translation error: " + err.message;
            }
            cache._localizationCache[messageKey] = translatedMessage;
        }

        let argObject = {};
        if (args.length === 1 && typeof args[0] === "object") {
            argObject = args[0];
        } else {
            for (let i = 0; i < args.length; i += 2) {
                // @ts-ignore
                argObject[args[i]] = args[i + 1];
            }
        }

        try {
            return translatedMessage.format<string>(argObject) as string;
        } catch (err: any) {
            return "Translation " + err;
        }
    };
};
