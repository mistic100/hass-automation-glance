import { HomeAssistant, LocalizeFunc } from 'custom-card-helpers';
import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { AutomationGlanceConfig } from '../types';
import { localize, setLang } from '../utils/localize.utils';
import { castArray, versionCompare } from '../utils/misc.utils';

@customElement('automation-glance')
export class AutomationGlanceCard extends LitElement {

    @property({ attribute: false }) public hass: HomeAssistant;

    @state() private config: AutomationGlanceConfig;

    static styles = css`
        hr {
            border-color: var(--divider-color);
            border-bottom: none;
            margin: var(--ha-space-4) 0;

            &:last-child {
                display: none;
            }
        }
    `;

    connectedCallback(): void {
        super.connectedCallback();

        if (versionCompare(this.hass.config.version, '2026.6.0') < 0) {
            this.config.showConditionStatus = false;
        }
    }

    protected willUpdate(changedProps: PropertyValues): void {
        if (changedProps.has("hass") && this.hass) {
            setLang(this.hass.locale?.language || this.hass.language || navigator.language.slice(0, 2));
        }
    }

    render() {
        if (!this.hass || !this.config) {
            return nothing;
        }

        return html`
            <ha-card>
                ${this.config.title
                ? html`
                    <h1 class="card-header">
                        <div class="name">${this.config.title}</div>
                    </h1>
                ` : nothing}
                <div class="card-content">
                ${this.config.entity.map(entityId => html`
                    <automation-glance-item
                        .hass=${this.hass}
                        .config=${this.config}
                        .entityId=${entityId}
                    ></automation-glance-item>
                    <hr />
                `)}
                </div>
            </ha-card>
        `;
    }

    setConfig(config: AutomationGlanceConfig) {
        const entity: string[] = castArray(config.entity);
        if (!entity.length) {
            throw new Error(localize('errors.missingEntity'));
        }
        if (entity.some(id => !id.startsWith('automation.'))) {
            throw new Error(localize('errors.invalidEntity'));
        }

        this.config = {
            showConditions: true,
            showConditionStatus: true,
            showDescription: true,
            showId: true,
            showLabels: true,
            showToggle: true,
            showTooltip: true,
            tap_action: 'more-info',
            ...config,
            entity,
        };
    }

    getCardSize() {
        return 4; // 200px, this is wrong but much simpler than trying to compute the height
    }

    static getStubConfig(hass: HomeAssistant, entities: string[]) {
        const automation = entities.find((id) => id.startsWith('automation.'));
        return automation ? { entity: [automation] } : null;
    }

    static getConfigForm() {
        // @ts-ignore
        const haLocalize: LocalizeFunc = document.querySelector('home-assistant')?.hass?.localize ?? ((key: string) => key);

        return {
            schema: [
                {
                    name: 'title',
                    selector: { text: {} },
                },
                {
                    name: 'entity',
                    required: true,
                    selector: {
                        entity: {
                            multiple: true,
                            reorder: true,
                            filter: { domain: 'automation' },
                        },
                    },
                },
                {
                    type: 'expandable',
                    name: 'interactions',
                    icon: 'mdi:gesture-tap',
                    flatten: true,
                    schema: [
                        {
                            name: 'tap_action',
                            default: 'more-info',
                            selector: {
                                select: {
                                    mode: 'dropdown',
                                    options: [
                                        { value: 'more-info', label: haLocalize('ui.panel.lovelace.editor.action-editor.actions.more-info') },
                                        { value: 'edit', label: haLocalize('ui.common.edit') },
                                    ],
                                },
                            },
                        },
                        {
                            type: 'grid',
                            name: '',
                            flatten: true,
                            schema: [
                                { name: 'showToggle', selector: { boolean: {} }, default: true },
                                { name: 'showTooltip', selector: { boolean: {} }, default: true },
                            ],
                        },
                    ],
                },
                {
                    type: 'expandable',
                    name: 'content',
                    icon: 'mdi:list-box',
                    flatten: true,
                    schema: [
                        {
                            type: 'grid',
                            name: '',
                            flatten: true,
                            schema: [
                                { name: 'showLabels', selector: { boolean: {} }, default: true },
                                { name: 'showDescription', selector: { boolean: {} }, default: true },
                                { name: 'showConditions', selector: { boolean: {} }, default: true },
                                { name: 'showConditionStatus', selector: { boolean: {} }, default: true },
                                { name: 'showId', selector: { boolean: {} }, default: true },
                            ],
                        },
                    ],
                },
            ],
            computeLabel: (schema: { name: string }) => {
                if ([
                    'showConditions',
                    'showConditionStatus',
                    'showDescription',
                    'showId',
                    'showLabels',
                    'showToggle',
                    'showTooltip',
                ].includes(schema.name)) {
                    return localize('config.labels.' + schema.name);
                }
            },
        };
    }
}
