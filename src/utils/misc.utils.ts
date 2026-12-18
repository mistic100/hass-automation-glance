import { version } from '../../package.json';
import { MAPPED_TRIGGERS } from '../constants';
import { AutomationCondition, AutomationTrigger } from '../types';

export function debugLog(message: string) {
    if (version === '0.0.0') {
        console.log('%c AUTOMATION-GLANCE %c ' + message,
            'color: orange; font-weight: bold; background: black',
            'color: initial; font-weight: initial; background: initial'
        );
    }
}

export function versionCompare(a: string, b: string): 0 | -1 | 1 {
    const partsA = a.split('.').map(Number);
    const partsB = b.split('.').map(Number);

    for (let i = 0; i < 3; i++) {
        if (partsA[i] < partsB[i]) {
            return -1;
        }
        if (partsA[i] > partsB[i]) {
            return 1;
        }
    }

    return 0;
}

export function listUsedDomains(items: AutomationTrigger[] | AutomationCondition[] = []): string[] {
    const conditionDomains = items
        .flatMap(item => {
            if (item.trigger) {
                if (item.trigger.includes('.')) {
                    return item.trigger.split('.').shift()!;
                } else if (MAPPED_TRIGGERS.includes(item.trigger)) {
                    return item.trigger;
                }
            } else if (item.condition) {
                if (['and', 'or', 'not'].includes(item.condition)) {
                    return listUsedDomains(item.conditions);
                } else if (item.condition?.includes('.')) {
                    return item.condition.split('.').shift()!;
                } else if (MAPPED_TRIGGERS.includes(item.condition)) {
                    return item.condition;
                }
            }
            return null;
        })
        .filter(item => item !== null);

    return [...new Set(conditionDomains)];
}

export function leftPad(val: any, n: number, pad: string): string {
    return String(val).padStart(n, pad);
}

export function castArray<T>(val: T | T[]): T[] {
    return Array.isArray(val) ? val : (val ? [val] : []);
}

export class Deferred<T = void> {
    #resolve: (p: T) => void = null!;

    readonly promise = new Promise(resolve => {
        this.#resolve = resolve;
    });

    resolve(p: T) {
        this.#resolve(p);
    }
}
