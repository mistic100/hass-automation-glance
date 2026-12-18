import { describe, it } from 'mocha';
import { renderWebhook } from '../../src/renderers/webhook.ts';
import { assertTemplate } from '../test-utils/template.utils.ts';

describe('renderWebhook', () => {
    it('renders the webhook ID, allowed methods, and local-only marker', () => {
        assertTemplate(
            renderWebhook(null!, {
                trigger: 'webhook',
                webhook_id: 'hook-123',
                allowed_methods: ['POST', 'PUT'],
                local_only: true,
            }),
            `
            <code>hook-123</code>
            [POST, PUT]
            (local)
            `
        );
    });
});
