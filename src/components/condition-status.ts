import { HomeAssistant } from 'custom-card-helpers';
import { css, html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { AutomationCondition, AutomationGlanceConfig } from '../types';

@customElement('automation-glance-condition-status')
export class AutomationGlanceConditionStatus extends LitElement {

    @property({ attribute: false }) public hass: HomeAssistant;
    @property({ attribute: false }) public config: AutomationGlanceConfig;
    @property({ attribute: false }) public condition: AutomationCondition;

    @property({ reflect: true }) private state: 'pass' | 'fail' | 'invalid' | 'unknown' = 'unknown';

    private _conditionUnsub?: Promise<any>;

    connectedCallback(): void {
        super.connectedCallback();
        this._subscribeCondition();
    }

    disconnectedCallback(): void {
        this._resetSubscription();
        super.disconnectedCallback();
    }

    private _resetSubscription() {
        if (this._conditionUnsub) {
            this._conditionUnsub.then((unsub) => unsub());
            delete this._conditionUnsub;
        }
    }

    private _subscribeCondition() {
        this._resetSubscription();

        if (!this.condition) {
            return;
        }

        this._conditionUnsub = this.hass.connection.subscribeMessage(
            (result: {
                result?: boolean;
                error?: string | { code: string; message: string };
            }) => {
                if (result.error) {
                    this.state = typeof result.error !== 'string' && result.error.code === 'invalid_format' ? 'invalid' : 'unknown';
                } else {
                    this.state = result.result ? 'pass' : 'fail';
                }
            },
            {
                type: 'subscribe_condition',
                condition: this.condition,
            }
        );
    }

    private get _icon() {
        switch (this.state) {
        case "pass":
            return "mdi:check-circle";
        case "fail":
            return "mdi:close-circle";
        case "invalid":
            return "mdi:alert-circle";
        default:
            return "mdi:help-circle";
        }
    }

    // copied from https://github.com/home-assistant/frontend/blob/dev/src/components/automation/ha-automation-row-live-test.ts
    static styles = css`
        :host {
            position: absolute;
            top: -6px;
            inset-inline-end: -6px;
            display: inline-block;
        }
        #indicator {
            width: 16px;
            height: 16px;
            display: grid;
            place-items: center;
            border-radius: var(--ha-border-radius-circle);
            background-color: var(--card-background-color);
            transition: all var(--ha-animation-duration-normal) ease-in-out;
        }
        #indicator ha-icon {
            width: 16px;
            height: 16px;
            --mdc-icon-size: 16px;
        }
        :host([state="pass"]) #indicator {
            color: var(--ha-color-green-60);
        }
        :host([state="fail"]) #indicator {
            color: var(--ha-color-orange-60);
        }
        :host([state="invalid"]) #indicator {
            color: var(--ha-color-red-60);
        }
        :host([state="unknown"]) #indicator {
            color: var(--ha-color-neutral-60);
        }
    `;

    render() {
        return html`
            <div
                id="indicator"
                role="status"
                tabindex="0"
            >
                <ha-icon .icon=${this._icon}></ha-icon>    
            </div>
        `;
    }

}
