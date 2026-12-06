import type { ComponentType } from 'react';

export type SightingDatePickerProps = {
    initialDate: string | null;
    disabled: boolean;
    onConfirm: (localDate: string) => void;
};

// Implementación de Android en SightingDatePicker.android.tsx.
export const SightingDatePicker: ComponentType<SightingDatePickerProps> =
    () => null;