import { HomeAssistant } from 'custom-card-helpers';
import { ICONS } from '../constants';
import { AutomationConfig, TYPE } from '../types';
import { debugLog, Deferred, listUsedDomains } from './misc.utils';

// key1 = category, key2 = domain, key3 = code, key4 = category
const loadedIcons: Record<TYPE, Record<string, Record<string, Record<TYPE, string>>>> = {
    trigger: {},
    condition: {},
};

// key1 = category, key2 = domain
const iconsDeferred: Record<TYPE, Record<string, Deferred>> = {
    trigger: {},
    condition: {},
};

/**
 * Load triggers and conditions icons
 */
export async function loadIcons(hass: HomeAssistant, automation: AutomationConfig, showConditions: boolean) {
    const toLoad: Record<TYPE, string[]> = {
        trigger: listUsedDomains(automation.triggers),
        condition: showConditions ? listUsedDomains(automation.conditions) : [],
    };

    const promises: Promise<any>[] = [];

    for (let [category, domains] of Object.entries(toLoad)) {
        const missing: string[] = [];

        domains.forEach(domain => {
            if (iconsDeferred[category as TYPE][domain]) {
                // the domain is already loading/loaded
                promises.push(iconsDeferred[category as TYPE][domain].promise);
            } else {
                missing.push(domain);
            }
        });

        if (missing.length) {
            const promise = _loadIcons(hass, category as TYPE, missing);
            promises.push(promise);
        }
    }

    await Promise.all(promises);
}

async function _loadIcons(hass: HomeAssistant, category: TYPE, domains: string[]): Promise<void> {
    const deferred = new Deferred();

    domains.forEach(domain => {
        debugLog(`Load icons: ${category} ${domain}`);
        iconsDeferred[category as TYPE][domain] = deferred;
    });

    const result = await hass.callWS<{ resources: any }>({
        type: 'frontend/get_icons',
        category: category + 's',
        integration: domains,
    });

    Object.assign(loadedIcons[category], result.resources);

    deferred.resolve();
}

export function getIcon(cat: TYPE, domain: string, code: string): string {
    return loadedIcons[cat][domain]?.[code]?.[cat] ?? ICONS._;
}
