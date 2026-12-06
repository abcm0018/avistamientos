import { ColorsApp } from '@/constants/theme';
import { styles } from '@/styles/sighting';
import { DatePickerDialog, Host } from '@expo/ui/jetpack-compose';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import type { SightingDatePickerProps } from './SightingDatePicker';

function localToday(date: Date): string {
    return [
        String(date.getFullYear()).padStart(4, '0'),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
}

export function SightingDatePicker({
    initialDate,
    disabled,
    onConfirm,
}: SightingDatePickerProps) {
    const [calendarLimit, setCalendarLimit] =
        useState<Date | null>(null);

    return (
        <>
            <Pressable
                style={[
                    styles.timeOption,
                    disabled && styles.disabledButton,
                ]}
                accessibilityRole="button"
                accessibilityState={{ disabled }}
                disabled={disabled}
                onPress={() => setCalendarLimit(new Date())}
            >
                <Text style={styles.timeOptionText}>
                    {initialDate === null
                        ? 'Indicar una fecha'
                        : 'Cambiar fecha'
                    }
                </Text>
            </Pressable>

            {calendarLimit !== null && (
                <Host>
                    <DatePickerDialog
                        initialDate={
                            initialDate &&
                            initialDate <= localToday(calendarLimit)
                                ? initialDate + 'T00:00:00.000Z'
                                : null
                        }
                        selectableDates={{ end: calendarLimit }}
                        confirmButtonLabel="Confirmar"
                        dismissButtonLabel="Cancelar"
                        color={ColorsApp.primary}
                        onDismissRequest={() => setCalendarLimit(null)}
                        onDateSelected={(date) => {
                            if (
                                disabled ||
                                !Number.isFinite(date.getTime())
                            ) {
                                return;
                            }

                            // Material representa los días del calendario
                            // en UTC. Extraemos solo el día, no un instante
                            // temporal del avistamiento.
                            const localDate =
                                date.toISOString().slice(0, 10);

                            if (localDate > localToday(new Date())) {
                                return;
                            }

                            setCalendarLimit(null);
                            onConfirm(localDate);
                        }}
                    />
                </Host>
            )}
        </>
    );
}