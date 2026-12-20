import { AreaRegistryEntry, DeviceRegistryEntry, HomeAssistant } from 'custom-card-helpers';
import { css, html, LitElement, nothing } from 'lit';
import { customElement, property, queryAll } from 'lit/decorators.js';
import { ICONS } from '../constants';
import { MAPPERS, RENDERERS } from '../renderers';
import { renderGeneric } from '../renderers/generic';
import { AutomationCondition, AutomationConfig, AutomationGlanceConfig, AutomationTrigger, RenderFn, TYPE } from '../types';
import { entityLabel, genericLabel, getLabel, unknownEntity } from '../utils/entity.utils';
import { getIcon } from '../utils/icons.utils';
import { localize } from '../utils/localize.utils';
import { castArray } from '../utils/misc.utils';

class AbstractAutomationBadges extends LitElement {

    @property({ attribute: false }) public hass: HomeAssistant;
    @property({ attribute: false }) public config: AutomationGlanceConfig;
    @property({ attribute: false }) public automation: AutomationConfig;

    static styles = css`
        :host {
            display: flex;
            flex-wrap: wrap;
            gap: var(--ha-space-2);
            padding: var(--ha-space-2);
            background: var(--primary-background-color);
            border-width: var(--ha-card-border-width, 1px);
            border-style: solid;
            border-color: var(--ha-card-border-color,var(--divider-color, #e0e0e0));
            border-radius: var(--ha-card-border-radius, var(--ha-border-radius-lg));
        }

        ha-label[data-entity-id] {
            cursor: pointer;
        }

        .trigger-id {
            position: absolute;
            top: -5px;
            inset-inline-start: -5px;
            background: var(--accent-color);
            color: var(--text-primary-color);
            border-radius: 50vh;
            font-size: var(--ha-font-size-s);
            padding: 0.05em 0.3em;
            z-index: 1;
        }

        ha-badge {
            --ha-font-weight-medium: normal;
            --ha-badge-icon-size: 24px;
        }

        ha-tooltip {
            --max-width: none;
        }

        ha-label {
            vertical-align: middle;
        }
    `;

    @queryAll('ha-badge')
    private _badges!: NodeListOf<HTMLElement>;

    protected firstUpdated(): void {
        this.updated();
    }

    protected updated() {
        // hack into shadow dom to tweak HaBadge style
        this._badges.forEach(haBadge => {
            const badge = haBadge.shadowRoot?.querySelector<HTMLElement>('.badge');
            const info = haBadge.shadowRoot?.querySelector<HTMLElement>('.info');
            if (badge) {
                badge.style.height = 'auto';
                badge.style.minHeight = 'var(--ha-badge-size,36px)';
                badge.style.paddingTop = '4px';
                badge.style.paddingBottom = '4px';
            }
            if (info) {
                info.style.textAlign = 'left';
            }
        });
    }

    protected renderBadge(config: AutomationTrigger | AutomationCondition, id: string): ReturnType<typeof html> {
        const type: TYPE = config.trigger ? 'trigger' : 'condition';

        const data = MAPPERS[config[type]]
            ? MAPPERS[config[type]](this.hass, config)
            : config;

        const badgeId = `${this.automation.id}-${id}`;
        const [domain, event] = data[type].split('.');

        let icon: string;
        if (event) {
            icon = getIcon(type, domain, event);
        } else {
            icon = ICONS[data[type]] ?? ICONS._;
        }

        let content: ReturnType<RenderFn>;
        if (data.alias) {
            content = data.alias;
        } else if (event) {
            content = renderGeneric(this.hass, data);
        } else {
            content = (RENDERERS[domain] ?? RENDERERS._)(this.hass, data);
        }

        return html`
            <ha-badge
                id=${badgeId}
                .type="badge"
                @click=${this._onClick}
            >
                ${data.trigger && data.id && this.config.showId
                ? html`<code class="trigger-id">${data.id.replace('generated-', '')}</code>`
                : nothing}

                ${data.condition && data.condition !== 'trigger' && this.config.showConditionStatus
                ? html`
                    <automation-glance-condition-status
                        .hass=${this.hass}
                        .config=${this.config}
                        .condition=${config}
                    ></automation-glance-condition-status>    
                ` : nothing}

                <ha-icon slot="icon" .icon=${icon}></ha-icon>

                ${this._renderTarget(data)}

                ${content}
            </ha-badge>
            ${this.config.showTooltip
                ? html`
                <ha-tooltip .for=${badgeId}>
                    <pre>${JSON.stringify(config, null, 2)}</pre>
                </ha-tooltip>
            ` : nothing}
        `;
    }

    private _onClick(e: Event) {
        const haLabel = e.composedPath().find(
            (el) => el instanceof HTMLElement && el.tagName === 'HA-LABEL'
        ) as HTMLElement;

        if (haLabel?.dataset.entityId) {
            this.dispatchEvent(
                new CustomEvent('hass-more-info', {
                    bubbles: true,
                    composed: true,
                    detail: { entityId: haLabel.dataset.entityId },
                })
            );
        }
    }

    private _renderTarget(data: AutomationTrigger | AutomationCondition) {
        return [
            ...castArray(data.target?.area_id)
                .map(areaId => this.hass.areas?.[areaId!] ?? { name: unknownEntity(areaId!) } as AreaRegistryEntry)
                .map(area => genericLabel(area.name, area.icon)),
            ...castArray(data.target?.label_id)
                .map(labelId => getLabel(labelId!) ?? { name: unknownEntity(labelId!) } as HaLabel)
                .map(label => genericLabel(label.name, label.icon, label.color)),
            ...castArray(data.target?.device_id)
                .map(deviceId => this.hass.devices?.[deviceId!] ?? { name: unknownEntity(deviceId!) } as DeviceRegistryEntry)
                .map(device => genericLabel(device.name!, ICONS.device)),
            ...castArray(data.target?.entity_id)
                .map(entityId => entityLabel(this.hass, entityId!)),
            ...castArray(data.entity_id)
                .map(entityId => entityLabel(this.hass, entityId!)),
        ];
    }
}


@customElement('automation-glance-triggers')
export class AutomationGlanceTriggers extends AbstractAutomationBadges {
    render() {
        if (!this.hass || !this.config || !this.automation) {
            return nothing;
        }

        return this.automation.triggers
            .filter(trigger => trigger.enabled !== false)
            .flatMap(trigger => {
                if (trigger.alias) {
                    return trigger;
                }
                if (trigger.trigger === 'time' && Array.isArray(trigger.at)) {
                    return trigger.at.map(at => ({ ...trigger, at }));
                }
                if (trigger.trigger === 'conversation' && Array.isArray(trigger.command)) {
                    return trigger.command.map(command => ({ ...trigger, command }));
                }
                if (trigger.trigger === 'event' && Array.isArray(trigger.event_type)) {
                    return trigger.event_type.map(event_type => ({ ...trigger, event_type }));
                }
                if (trigger.trigger === 'tag' && Array.isArray(trigger.tag_id)) {
                    return trigger.tag_id.map(tag_id => ({ ...trigger, tag_id }));
                }
                return trigger;
            })
            .map((trigger, i) => this.renderBadge(trigger, `trigger-${i}`));
    }
}


@customElement('automation-glance-conditions')
export class AutomationGlanceConditions extends AbstractAutomationBadges {
    static styles = css`
        ${super.styles}

        :host {
            padding: 0 0 var(--ha-space-2) 0;
            background: none;
            border: none;
        }

        .bloc {
            padding: var(--ha-space-2);
            border-width: var(--ha-card-border-width, 1px);
            border-style: solid;
            border-color: var(--ha-card-border-color,var(--divider-color, #e0e0e0));
            border-radius: var(--ha-card-border-radius, var(--ha-border-radius-lg));
            background: var(--primary-background-color);

            /* alternate colors */
            .bloc {
                --ha-card-background: var(--primary-background-color);
                background: var(--card-background-color);

                .bloc {
                    --ha-card-background: initial;
                    background: var(--primary-background-color);
                }
            }

            .bloc-header {
                flex: none;
                width: 100%;
                display: flex;
                gap: var(--ha-space-2);
                align-items: center;
                margin-bottom: var(--ha-space-1);
            }

            .bloc-content {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: var(--ha-space-2);
                border-left: 2px solid var(--ha-color-border-neutral-quiet);
                margin-left: calc(var(--ha-space-1) + 8px);
                padding-left: var(--ha-space-2);
            }
        }

        .leading-icon-wrapper {
            display: flex;
            justify-content: center;
            align-items: center;
            padding: var(--ha-space-1);
            background-color: var(--ha-color-fill-neutral-loud-resting);
            border-radius: var(--ha-border-radius-md);
            transform: rotate(45deg);
            width: 18px;

            ha-icon {
                --mdc-icon-size: 18px;
                transform: rotate(-45deg);
                line-height: 1;
            }
        }
    `;

    render() {
        if (!this.hass || !this.config || !this.automation) {
            return nothing;
        }

        return this.renderConditions(this.automation.conditions);
    }

    renderConditions(conditions: AutomationCondition[], rootId = 'cond'): ReturnType<typeof html>[] {
        return conditions
            .filter(condition => condition.enabled !== false)
            .flatMap(condition => {
                if (condition.alias) {
                    return condition;
                }
                if (condition.condition === 'trigger' && Array.isArray(condition.id)) {
                    return condition.id.map(id => ({ ...condition, id }));
                }
                return condition;
            })
            .map((condition: AutomationCondition, i: number) => {
                const id = `${rootId}-${i}`;
                if (['and', 'or', 'not'].includes(condition.condition)) {
                    const icon = ICONS[condition.condition];

                    return html`
                        <div class="bloc">
                            <div class="bloc-header">
                                <div class="leading-icon-wrapper">
                                    <ha-icon .icon=${icon}></ha-icon>
                                </div>
                                ${condition.alias ?? localize('conditions.group.' + condition.condition, { count: condition.conditions?.length ?? 0 })}
                            </div>
                            <div class="bloc-content">
                                ${this.renderConditions(condition.conditions ?? [], id)}
                            </div>
                        </div>
                    `;
                } else {
                    return this.renderBadge(condition, id);
                }
            });
    }
}
