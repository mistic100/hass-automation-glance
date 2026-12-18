# Automation glance

Home Assistant card to display details about automations.

![](./screenshots/card.png)

## Features

- Automation icon and name
- Toggle for automation activation
- Automation description
- List of triggers and conditions

The following triggers are supported:

- calendar
- conversation
- device
- event
- homeassistant
- mqtt
- numeric_state
- state
- sun
- tag
- template
- time
- time_pattern
- trigger
- webhook
- zone
- **AND** all purpose specific triggers (with a dot in the name)

> [!NOTE]
> Purpose specific triggers are supported through a generic renderer which loads icons and translations from the backend. Not all options are supported yet.

> [!NOTE]
> `device` triggers are not translated


## Installation

### Marketplace

The card is available in Home Assistant Marketplace.

[![Open your Home Assistant instance and browse the Marketplace.](https://my.home-assistant.io/badges/marketplace_browse.svg)](https://my.home-assistant.io/redirect/marketplace_browse/?search=Automation+Glance)

### Manual

1. Download `automation-glance.js` from [latest release](https://github.com/mistic100/hass-automation-glance/releases/latest)
2. Put `automation-glance.js` file into your `config/www` folder.
3. Add a reference to `automation-glance.js` via two ways:
    - **Via UI:** _Settings_ → _Dashboards_ → _More Options icon_ → _Resources_ → _Add Resource_ → Set _Url_ as `/local/automation-glance.js` → Set _Resource type_ as `JavaScript Module`.  
      **Note:** If you do not see the Resources menu, you will need to enable _Advanced Mode_ in your _User Profile_

    - **Via YAML:** Add following code to `lovelace` section in your `configuration.yaml` file
      ```yaml
        resources:
            - url: /local/automation-glance.js
              type: module
      ```


## Usage

The card can be configured through the UI or manually.

### Example configuration

```yaml
type: custom:automation-glance
title: 'Chauffages'
entity:
  - automation.chauffage_sbd_on
  - automation.chauffage_sdb_off
  - automation.clim_chambre_on
  - automation.clim_chambre_off
showDescription: false
showToggle: true
showConditions: true
showId: true
showTooltip: true
```

### Options

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `type` **(required)** | string | | `custom:automation-glance` |
| `entity` **(required)** | list | | List of `automation` entities |
| `title` | string | | Title of the card |
| `tap_action` | `more-info`, `edit` | `more-info` | Action on tap on the automation name.
| `showLabels` | boolean | `true` | Displays the labels of the automation |
| `showDescription` | boolean | `true` | Displays the description of the automation |
| `showToggle` | boolean | `true` | Displays the automation activation toggle |
| `showConditions` | boolean | `true` | Displays conditions bellow triggers |
| `showConditionStatus` | boolean | `true` | Displays conditions status as a small badge (only supported since 2026.6.0) |
| `showId` | boolean | `true` | Displays specific triggers id as a small badge |
| `showTooltip` | boolean | `true` | Adds a tooltip to visualize the raw trigger configuration |


## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
