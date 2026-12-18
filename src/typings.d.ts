import "custom-card-helpers";

declare global {
    interface Window {
        customCards: any[];
    }

    interface HaLabel {
        color: string;
        icon: string;
        label_id: string;
        name: string;
    }

    interface HaTag {
        id: string;
        name: string;
    }
}

declare module "custom-card-helpers" {
    export interface AreaRegistryEntry {
        icon: string;
    }
}
