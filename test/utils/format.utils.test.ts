import { describe, it } from 'mocha';
import assert from 'node:assert/strict';
import { formatFor, formatOffset } from '../../src/utils/format.utils.ts';

describe('formatOffset', () => {
    it('adds a positive sign to unsigned string offsets', () => {
        assert.equal(formatOffset('00:05:00'), ' +00:05:00');
    });

    it('preserves a sign already present in string offsets', () => {
        assert.equal(formatOffset('-00:05:00'), ' -00:05:00');
    });

    it('formats object offsets with a sign and padded time', () => {
        assert.equal(formatOffset({ days: 1, hours: 2, minutes: 3, seconds: 4 }), ' +1d 02:03:04');
    });

    it('formats negative and forced-negative object offsets', () => {
        assert.equal(formatOffset({ hours: -1 }), ' -01:00:00');
        assert.equal(formatOffset({ hours: 1 }, true), ' -01:00:00');
    });

    it('returns an empty string for zero offsets', () => {
        assert.equal(formatOffset(''), '');
        assert.equal(formatOffset({ days: 0, hours: 0, minutes: 0, seconds: 0 }), '');
    });
});

describe('formatFor', () => {
    it('localizes object durations and pads their time components', () => {
        assert.equal(formatFor({ hours: 1, minutes: 2, seconds: 3 }), ' for 01:02:03');
    });

    it('localizes non-zero string durations', () => {
        assert.equal(formatFor('00:00:10'), ' for 00:00:10');
    });

    it('returns an empty string for zero durations', () => {
        assert.equal(formatFor('00:00:00'), '');
        assert.equal(formatFor({ hours: 0, minutes: 0, seconds: 0 }), '');
        assert.equal(formatFor(''), '');
    });
});
