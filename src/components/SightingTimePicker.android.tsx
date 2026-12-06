import { ColorsApp } from '@/constants/theme';
import { styles } from '@/styles/sighting';
import { Host, TimePickerDialog } from '@expo/ui/jetpack-compose';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import type { SightingTimePickerProps } from './SightingTimePicker';

export function SightingTimePicker({
    initialTime,
    disabled,
    onConfirm,
    onRemove,
}: SightingTimePickerProps) {
    const [pickerValue, setPickerValue] = useState<string | null>(null);

    function openPicker() {
        if (disabled) return;

        const hour = initialTime
            ? Number(initialTime.slice(0, 2))
            : 12;

        const minute = initialTime
            ? Number(initialTime.slice(3, 5))
            : 0;

        // Fecha auxiliar para transportar la hora al control nativo.
        // No es la fecha del avistamiento ni se guarda en el borrador.
        setPickerValue(
            new Date(2000, 0, 15, hour, minute).toISOString()
        );
    }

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
                onPress={openPicker}
            >
                <Text style={styles.timeOptionText}>
                    {initialTime === null
                        ? 'También recuerdo la hora'
                        : 'Cambiar hora: ' + initialTime}
                </Text>
            </Pressable>

            {initialTime !== null && (
                <Pressable
                    style={[
                        styles.timeOption,
                        disabled && styles.disabledButton,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ disabled }}
                    disabled={disabled}
                    onPress={onRemove}
                >
                    <Text style={styles.timeOptionText}>
                        Dejar solo el día, sin hora
                    </Text>
                </Pressable>
            )}

            {pickerValue !== null && (
                <Host>
                    <TimePickerDialog
                        initialDate={pickerValue}
                        is24Hour
                        color={ColorsApp.primary}
                        confirmButtonLabel="Confirmar"
                        dismissButtonLabel="Cancelar"
                        onDismissRequest={() => setPickerValue(null)}
                        onDateSelected={(date) => {
                            if (
                                disabled ||
                                !Number.isFinite(date.getTime())
                            ) {
                                return;
                            }

                            const localTime = [
                                String(date.getHours()).padStart(2, '0'),
                                String(date.getMinutes()).padStart(2, '0'),
                            ].join(':');

                            setPickerValue(null);
                            onConfirm(localTime);
                        }}
                    />
                </Host>
            )}
        </>
    );
}