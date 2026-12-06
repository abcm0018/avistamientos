import type { ComponentType } from 'react';

export type SightingTimePickerProps = {
    initialTime: string | null;
    disabled: boolean;
    onConfirm: (localTime: string) => void;
    onRemove: () => void;
};

// Android utiliza SightingTimePicker.android.tsx.
// La implementación para las otras plataformas queda pendiente.
export const SightingTimePicker: ComponentType<SightingTimePickerProps> =
    () => null;