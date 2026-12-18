import { localize } from './localize.utils';
import { leftPad } from './misc.utils';

function formatTime(days: number, hours: number, minutes: number, seconds: number, opt?: {
    forceSign?: boolean,
    forceNegative?: boolean,
}): string {
    let result = opt?.forceSign ? '+' : '';
    if (opt?.forceNegative || days < 0 || hours < 0 || minutes < 0 || seconds < 0) {
        result = '-';
    }
    if (days) {
        result += `${Math.abs(days)}d `;
    }
    if (hours || minutes || seconds) {
        result += `${leftPad(Math.abs(hours), 2, '0')}:${leftPad(Math.abs(minutes), 2, '0')}:${leftPad(Math.abs(seconds), 2, '0')}`;
    }
    return result;
}

export function formatOffset(triggerOffset: string | { days?: number, hours?: number, minutes?: number, seconds?: number }, forceNegative = false): string {
    if (typeof triggerOffset === 'object') {
        if (!triggerOffset.days && !triggerOffset.hours && !triggerOffset.minutes && !triggerOffset.seconds) {
            return '';
        }
        return ' ' + formatTime(triggerOffset.days ?? 0, triggerOffset.hours ?? 0, triggerOffset.minutes ?? 0, triggerOffset.seconds ?? 0, {
            forceSign: true,
            forceNegative,
        });
    } else if (triggerOffset) {
        return ' ' + (!['+', '-'].includes(triggerOffset[0]) ? '+' : '') + triggerOffset;
    } else {
        return '';
    }
}

export function formatFor(triggerFor: string | { hours?: number, minutes?: number, seconds?: number }): string {
    if (typeof triggerFor === 'object') {
        if (!triggerFor.hours && !triggerFor.minutes && !triggerFor.seconds) {
            return '';
        }
        return ' ' + localize('triggers.for', {
            for: formatTime(0, triggerFor.hours ?? 0, triggerFor.minutes ?? 0, triggerFor.seconds ?? 0)
        });
    } else if (triggerFor && !/^0+:0+:0+$/.test(triggerFor)) {
        return ' ' + localize('triggers.for', {
            for: triggerFor,
        });
    } else {
        return '';
    }
}
