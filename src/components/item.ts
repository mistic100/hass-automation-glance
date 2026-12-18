import { HomeAssistant } from 'custom-card-helpers';
import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { AutomationConfig, AutomationGlanceConfig } from '../types';
import { getLabel, loadDevices, loadLabels, loadTags, unknownEntity } from '../utils/entity.utils';
import { loadIcons } from '../utils/icons.utils';
import { loadTranslations, localize } from '../utils/localize.utils';
import { castArray } from '../utils/misc.utils';

@customElement('automation-glance-item')
export class AutomationGlanceItem extends LitElement {

    @property({ attribute: false }) public hass: HomeAssistant;
    @property({ attribute: false }) public config: AutomationGlanceConfig;
    @property({ type: String }) public entityId: string;

    @state() private automation: AutomationConfig | null = null;
    @state() private error: string | null = null;

    #currentId: string | null = null;

    static styles = css`
        :host {
            display: block;
        }
        
        .badges {
            display: flex;
            gap: var(--ha-space-1);
        }

        .description {
            color: var(--secondary-text-color);
            margin-bottom: var(--ha-space-2);
        }

        ha-expansion-panel {
            margin-top: var(--ha-space-2);
            background: repeating-linear-gradient(
                45deg,
                var(--primary-background-color) 0 10px,
                var(--card-background-color) 10px 20px
            );
            background-size: 28.2842712475px 28.2842712475px; /* 20px * sqrt(2) */
            background-position: top left;
            background-repeat: repeat;
        }
    `;

    render() {
        if (!this.hass || !this.config || !this.entityId) {
            return nothing;
        }

        const stateObj = this.hass.states[this.entityId];

        const tapAction = this.config.tap_action === 'edit'
            ? { action: 'navigate', navigation_path: `/config/automation/edit/${this.automation?.id}` }
            : { action: 'more-info' };

        return html`
            <hui-generic-entity-row
                .hass=${this.hass}
                .config=${{ entity: this.entityId, tap_action: tapAction }}
            >
                <div class="badges">
                    ${this.config.showLabels
                ? castArray(this.hass.entities?.[this.entityId]?.labels)
                    .map(labelId => getLabel(labelId!) ?? unknownEntity(labelId!))
                    .map(label => html`
                        <ha-label dense .color=${label.color}>
                            ${label.icon ? html`<ha-icon slot="icon" .icon=${label.icon}></ha-icon>` : nothing}
                            ${label.name}
                        </ha-label>    
                    `)
                : nothing}
                    
                    ${this.config.showToggle
                ? html`
                    <ha-entity-toggle
                        .hass=${this.hass}
                        .stateObj=${stateObj}
                    ></ha-entity-toggle>
                ` : nothing}
                </div>
            </hui-generic-entity-row>

            ${this.error
                ? html`
                <ha-alert alert-type="error">
                    ${this.error}
                </ha-alert>
            ` : nothing}

            ${this.automation
                ? html`
                ${this.automation.description && this.config.showDescription
                        ? html`
                    <div class="description">
                        <ha-markdown .content=${this.automation.description}></ha-markdown>
                    </div>
                ` : nothing}

                <automation-glance-triggers
                    .hass=${this.hass}
                    .config=${this.config}
                    .automation=${this.automation}
                ></automation-glance-triggers>

                ${this.automation.conditions?.length && this.config.showConditions
                        ? html`
                    <ha-expansion-panel .expanded=${true} outlined>
                        <span slot="header">${localize('conditions.title')}</span>
                        <automation-glance-conditions
                            .hass=${this.hass}
                            .config=${this.config}
                            .automation=${this.automation}
                        ></automation-glance-conditions>
                    </ha-expansion-panel>
                ` : nothing}
            ` : nothing}
        `;
    }

    updated() {
        if (!this.hass || !this.entityId) {
            return;
        }

        this.#getAutomationConfig();
    }

    async #getAutomationConfig() {
        if (this.entityId === this.#currentId) {
            return;
        }

        const entityId = this.entityId;

        try {
            this.#currentId = entityId;

            const result = await this.hass.callWS<{ config: AutomationConfig }>({
                type: 'automation/config',
                entity_id: entityId
            });
            const automation = result.config;

            await Promise.all([
                loadDevices(this.hass, automation),
                loadLabels(this.hass, automation, entityId, this.config.showLabels!),
                loadTags(this.hass, automation),
                loadTranslations(this.hass, automation, this.config.showConditions!),
                loadIcons(this.hass, automation, this.config.showConditions!),
            ]);

            if (this.entityId === entityId) {
                this.automation = automation;
                this.error = null;
            }

        } catch (err) {
            console.error(err);

            if (this.entityId === entityId) {
                this.error = localize('errors.fetchError');
                this.automation = null;
                this.#currentId = null;
            }
        }
    }

}
