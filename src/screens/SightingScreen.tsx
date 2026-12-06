import { AppNotice } from '@/components/AppNotice';
import { SightingDatePicker } from '@/components/SightingDatePicker.android';
import { SightingTimePicker } from '@/components/SightingTimePicker.android';
import { ColorsApp } from '@/constants/theme';
import { useSighting } from '@/hooks/useSighting';
import { useSubmitSighting } from '@/hooks/useSubmitSighting';
import { ROUTES } from '@/navigation/routes';
import { validateSightingDraft } from '@/services/sightingValidation';
import { styles } from '@/styles/sighting';
import type { SightingType } from '@/types/sighting';
import { SightingTime } from '@/types/sightingTime';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const SightingScreen = () => {
    const {
        draft,
        saveDraft,
        submissionConfirmed,
        submissionResult,
        saveSubmissionResult,
    } = useSighting();

    const { isSubmitting, handleSubmit } = useSubmitSighting();
    const [editingTime, setEditingTime] =useState<SightingTime | null>(null);

    const [notice, setNotice] = useState<{
        title: string;
        message: string;
    } | null>(null);

    const isLocked = isSubmitting || submissionConfirmed || submissionResult !== null;

    const validation = validateSightingDraft(draft);
    const canSubmit = !isLocked && validation.ok;

    // Bloquea el retroceso mientras se procesa el envío.
    usePreventRemove(isSubmitting, () => {});

    useEffect(() => {
        if (submissionResult && !isSubmitting) {
            router.replace(ROUTES.submissionResult);
        }
    }, [submissionResult, isSubmitting]);

    function handleTypeChange(sightingType: SightingType) {
        if (draft === null || isLocked) {
            return;
        }

        saveDraft({
            ...draft,
            sightingType,
        });
    }

    function handleObservationsChange(observations: string) {
        if (draft === null || isLocked) {
            return;
        }

        saveDraft({
            ...draft,
            observations,
        });
    }

    function handleOpenTimeEditor() {
        if (draft?.photoSource !== 'gallery' || isLocked) return;

        setEditingTime({ ...draft.sightingTime });
    }

    function handleCancelTimeEditor() {
        setEditingTime(null);
    }

    function handleSaveTimeEditor() {
        if (
            draft?.photoSource !== 'gallery' ||
            isLocked ||
            editingTime === null ||
            editingTime.status === 'pending'
        ) return;

        saveDraft({
            ...draft,
            sightingTime: editingTime,
        });

        setEditingTime(null);
    }

    function handleConfirmPhotoTime() {
        if (
            draft?.photoSource !== 'gallery' ||
            isLocked ||
            editingTime === null ||
            draft.photoCaptureTime.status !== 'candidate'
        ) return;

        const candidate = draft.photoCaptureTime;

        setEditingTime({
            status: 'provided',
            precision: 'date-time',
            source: 'photo-confirmed',
            localDate: candidate.localDateTime.slice(0, 10),
            localTime: candidate.localDateTime.slice(11),
            timeZone: null,
            utcOffsetMinutes: candidate.utcOffsetMinutes,
        });
    }

    function handleEditDate(localDate: string) {
        if (isLocked) return;

        setEditingTime((previous) => {
            if (previous === null) return null;

            // Confirmar el mismo día no cambia los datos existentes.
            if (
                previous.status === 'provided' &&
                previous.localDate === localDate
            ) return previous;

            // Cambiar de día conserva la hora y su precisión,
            // pero invalida la zona y el desplazamiento anteriores.
            if (
                previous.status === 'provided' &&
                previous.precision === 'date-time'
            ) {
                return {
                    ...previous,
                    source: 'user',
                    localDate,
                    timeZone: null,
                    utcOffsetMinutes: null,
                };
            }

            return {
                status: 'provided',
                precision: 'date',
                source: 'user',
                localDate,
            };
        });
    }

    function handleEditTime(localTime: string) {
        if (isLocked) return;

        setEditingTime((previous) => {
            if (previous?.status !== 'provided') return previous;

            // El reloj permite editar minutos, no segundos.
            // Confirmar los mismos minutos conserva el dato original.
            if (
                previous.precision === 'date-time' &&
                previous.localTime.slice(0, 5) === localTime
            ) return previous;

            return {
                status: 'provided',
                precision: 'date-time',
                source: 'user',
                localDate: previous.localDate,
                localTime,
                timeZone: null,
                utcOffsetMinutes: null,
            };
        });
    }

    function handleRemoveTime() {
        if (isLocked) return;

        setEditingTime((previous) => {
            if (previous?.status !== 'provided') return previous;

            return {
                status: 'provided',
                precision: 'date',
                source: previous.source,
                localDate: previous.localDate,
            };
        });
    }

    function handleUnknownSightingTime() {
        if (
            draft?.photoSource !== 'gallery' ||
            isLocked ||
            editingTime === null
        ) return;

        setEditingTime({ status: 'unknown' });
    }

    function handleBack() {
        if (isLocked) {
            return;
        }

        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace(ROUTES.home);
        }
    }

    async function handleSendPress() {
        if (!canSubmit) {
            return;
        }

        setNotice(null);

        const result = await handleSubmit();

        if (result === null) {
            return;
        }

        const shouldStayOnForm = 
            result.status === 'error' &&
            (
                result.reason === 'validation' ||
                result.reason === 'preparation' ||
                result.reason === 'configuration' 
            );

            if (shouldStayOnForm) {
                setNotice({
                    title: 'No se pudo completar el envío',
                    message: result.message,
                });
                return;
            }

            saveSubmissionResult(result);
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <Pressable
                        style={styles.backButton}
                        accessibilityRole="button"
                        accessibilityLabel="Volver"
                        accessibilityState={{ disabled: isLocked }}
                        disabled={isLocked}
                        onPress={handleBack}
                    >
                        <SymbolView
                            name={{
                                ios: 'chevron.left',
                                android: 'chevron_left',
                                web: 'chevron_left',
                            }}
                            size={24}
                            tintColor={ColorsApp.text}
                            accessible={false}
                        />
                    </Pressable>

                    <Text
                        style={styles.title}
                        accessibilityRole="header"
                    >
                        Datos del avistamiento
                    </Text>
                </View>

                {draft === null && (
                    <Text style={styles.message}>
                        {submissionConfirmed
                            ? 'Recepción confirmada. Abriendo la confirmación…'
                            : 'No hay un avistamiento en preparación. Vuelve al inicio para comenzar.'}
                    </Text>
                )}

                {draft !== null && (
                    <>
                        <Text style={styles.label}>
                            Tipo de avistamiento
                        </Text>

                        <View style={styles.typeOptions}>
                            <Pressable
                                style={[
                                    styles.typeCard,
                                    draft.sightingType === 'adult' &&
                                        styles.typeCardSelected,
                                ]}
                                accessibilityRole="radio"
                                accessibilityLabel="Individuo adulto"
                                accessibilityState={{
                                    checked: draft.sightingType === 'adult',
                                    disabled: isLocked,
                                }}
                                disabled={isLocked}
                                onPress={() => handleTypeChange('adult')}
                            >
                                <Image
                                    source={require('../../assets/images/avispa-icono.png')}
                                    style={styles.typeIcon}
                                    contentFit="contain"
                                    tintColor={ColorsApp.primary}
                                    accessible={false}
                                />

                                <Text style={styles.typeCardText}>
                                    Individuo
                                </Text>
                            </Pressable>

                            <Pressable
                                style={[
                                    styles.typeCard,
                                    draft.sightingType === 'nest' &&
                                        styles.typeCardSelected,
                                ]}
                                accessibilityRole="radio"
                                accessibilityLabel="Nido"
                                accessibilityState={{
                                    checked: draft.sightingType === 'nest',
                                    disabled: isLocked,
                                }}
                                disabled={isLocked}
                                onPress={() => handleTypeChange('nest')}
                            >
                                <Image
                                    source={require('../../assets/images/nido-icono.png')}
                                    style={styles.typeIcon}
                                    contentFit="contain"
                                    tintColor={ColorsApp.primary}
                                    accessible={false}
                                />

                                <Text style={styles.typeCardText}>
                                    Nido
                                </Text>
                            </Pressable>
                        </View>


                        {draft.photoSource === 'gallery' && (
                            <>
                                <View style={styles.compactRow}>
                                    <View style={styles.compactRowContent}>
                                        <Text style={styles.compactRowTitle}>
                                            ¿Cuándo lo viste?
                                        </Text>
                                        <Text
                                            style={styles.compactRowDescription}
                                            accessibilityLiveRegion="polite"
                                        >
                                            {draft.sightingTime.status === 'pending'
                                                ? 'Fecha pendiente de indicar'
                                                : draft.sightingTime.status === 'unknown'
                                                    ? 'No recuerdas la fecha'
                                                    : draft.sightingTime.localDate
                                                        .split('-').reverse().join('/') +
                                                    (draft.sightingTime.precision === 'date-time'
                                                        ? ' · ' + draft.sightingTime.localTime
                                                        : '')}
                                        </Text>
                                    </View>
                                    <Pressable
                                        style={[
                                            styles.compactRowButton,
                                            isLocked && styles.disabledButton,
                                        ]}
                                        accessibilityRole="button"
                                        accessibilityLabel="Indicar o cambiar la fecha del avistamiento"
                                        accessibilityState={{ disabled: isLocked }}
                                        disabled={isLocked}
                                        onPress={handleOpenTimeEditor}
                                    >
                                        <Text style={styles.compactRowButtonText}>
                                            {draft.sightingTime.status === 'pending'
                                                ? 'Indicar'
                                                : 'Cambiar'}
                                        </Text>
                                    </Pressable>
                                </View>
                                {editingTime !== null && (
                                    <Modal
                                        visible
                                        transparent
                                        animationType="slide"
                                        onRequestClose={handleCancelTimeEditor}
                                    >
                                        <SafeAreaView style={styles.timeOverlay}>
                                            <View style={styles.timeSheet}>
                                                <View style={styles.timeSheetHeader}>
                                                    <Text
                                                        style={styles.timeSheetTitle}
                                                        accessibilityRole="header"
                                                    >
                                                        ¿Cuándo viste la avispa?
                                                    </Text>

                                                    <Pressable
                                                        style={styles.timeClose}
                                                        accessibilityRole="button"
                                                        accessibilityLabel="Descartar cambios y cerrar"
                                                        onPress={handleCancelTimeEditor}
                                                    >
                                                        <Text style={styles.timeCloseText}>×</Text>
                                                    </Pressable>
                                                </View>

                                                <ScrollView
                                                    style={styles.timeSheetScroll}
                                                    contentContainerStyle={styles.timeSheetContent}
                                                    keyboardShouldPersistTaps="handled"
                                                >
                                                    {(
                                                        editingTime.status === 'pending' ||
                                                        editingTime.status === 'unknown'
                                                    ) && (
                                                        draft.photoCaptureTime.status === 'candidate' ? (
                                                            <>
                                                                <Text style={styles.timeText}>
                                                                    Fecha registrada en la fotografía
                                                                </Text>

                                                                <Text style={styles.timePhotoDate}>
                                                                    {draft.photoCaptureTime.localDateTime
                                                                        .slice(0, 10)
                                                                        .split('-')
                                                                        .reverse()
                                                                        .join('/')}
                                                                    {' · '}
                                                                    {draft.photoCaptureTime.localDateTime.slice(11, 16)}
                                                                </Text>

                                                                <Text style={styles.timeText}>
                                                                    ¿Coincide con el momento en que viste la avispa?
                                                                </Text>

                                                                <Pressable
                                                                    style={styles.timeOption}
                                                                    accessibilityRole="button"
                                                                    accessibilityState={{ disabled: isLocked }}
                                                                    disabled={isLocked}
                                                                    onPress={handleConfirmPhotoTime}
                                                                >
                                                                    <Text style={styles.timeOptionText}>
                                                                        Sí, coincide
                                                                    </Text>
                                                                </Pressable>
                                                            </>
                                                        ) : (
                                                            <Text style={styles.timeText}>
                                                                No hay una fecha de captura disponible en esta fotografía.
                                                            </Text>
                                                        )
                                                    )}

                                                    <SightingDatePicker
                                                        initialDate={
                                                            editingTime.status === 'provided'
                                                                ? editingTime.localDate
                                                                : null
                                                        }
                                                        disabled={isLocked}
                                                        onConfirm={handleEditDate}
                                                    />

                                                    {editingTime.status === 'provided' && (
                                                        <View style={styles.timeSection}>
                                                            <Text
                                                                style={styles.timeText}
                                                                accessibilityLiveRegion="polite"
                                                            >
                                                                Fecha elegida: {editingTime.localDate
                                                                    .split('-')
                                                                    .reverse()
                                                                    .join('/')}
                                                                {editingTime.precision === 'date-time'
                                                                    ? ' · ' + editingTime.localTime
                                                                    : ''}
                                                            </Text>

                                                            <SightingTimePicker
                                                                initialTime={
                                                                    editingTime.precision === 'date-time'
                                                                        ? editingTime.localTime
                                                                        : null
                                                                }
                                                                disabled={isLocked}
                                                                onConfirm={handleEditTime}
                                                                onRemove={handleRemoveTime}
                                                            />
                                                        </View>
                                                    )}

                                                    <Pressable
                                                        style={styles.timeOption}
                                                        accessibilityRole="button"
                                                        accessibilityState={{ disabled: isLocked }}
                                                        disabled={isLocked}
                                                        onPress={handleUnknownSightingTime}
                                                    >
                                                        <Text style={styles.timeOptionText}>
                                                            No recuerdo la fecha
                                                        </Text>
                                                    </Pressable>

                                                    {editingTime.status === 'unknown' && (
                                                        <Text
                                                            style={styles.timeText}
                                                            accessibilityLiveRegion="polite"
                                                        >
                                                            Has elegido no indicar la fecha porque no la recuerdas.
                                                        </Text>
                                                    )}
                                                </ScrollView>

                                                <View style={styles.timeEditorActions}>
                                                    <Pressable
                                                        style={[
                                                            styles.timeEditorSave,
                                                            (isLocked || editingTime.status === 'pending') &&
                                                                styles.disabledButton,
                                                        ]}
                                                        accessibilityRole="button"
                                                        accessibilityState={{
                                                            disabled: isLocked ||
                                                                editingTime.status === 'pending',
                                                        }}
                                                        disabled={
                                                            isLocked || editingTime.status === 'pending'
                                                        }
                                                        onPress={handleSaveTimeEditor}
                                                    >
                                                        <Text style={styles.timeEditorSaveText}>
                                                            Guardar
                                                        </Text>
                                                    </Pressable>

                                                    <Pressable
                                                        style={styles.timeEditorCancel}
                                                        accessibilityRole="button"
                                                        onPress={handleCancelTimeEditor}
                                                    >
                                                        <Text style={styles.timeButtonText}>
                                                            Cancelar
                                                        </Text>
                                                    </Pressable>
                                                </View>
                                            </View>
                                        </SafeAreaView>
                                    </Modal>
)}
                            </>
                        )}

                        <Text style={styles.label}>
                            Observaciones (opcional)
                        </Text>

                        <TextInput
                            style={styles.observationsInput}
                            value={draft.observations ?? ''}
                            onChangeText={handleObservationsChange}
                            placeholder="Añade cualquier detalle que pueda ser de ayuda..."
                            placeholderTextColor="#757575"
                            accessibilityLabel="Observaciones opcionales"
                            editable={!isLocked}
                            multiline
                            textAlignVertical="top"
                            underlineColorAndroid="transparent"
                        />

                        <View style={styles.notice}>
                            <SymbolView
                                name={{
                                    ios: 'info.circle',
                                    android: 'info',
                                    web: 'info',
                                }}
                                size={24}
                                tintColor={ColorsApp.primary}
                                accessible={false}
                            />

                            <Text style={styles.noticeText}>
                                {validation.ok
                                    ? 'Se enviarán la fotografía, la ubicación y los datos indicados al servidor de pruebas.'
                                    : validation.message}
                            </Text>


                        </View>
                    </>
                )}
            </ScrollView>
            {draft !== null && (
                <View style={styles.footer}>
                    <Pressable
                        style={[
                            styles.submitButton,
                            !canSubmit && { backgroundColor: '#757575' },
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{
                            disabled: !canSubmit,
                            busy: isSubmitting,
                        }}
                        disabled={!canSubmit}
                        onPress={handleSendPress}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator color={ColorsApp.white} />
                        ) : (
                            <SymbolView
                                name={{
                                    ios: 'paperplane',
                                    android: 'send',
                                    web: 'send',
                                }}
                                size={24}
                                tintColor={ColorsApp.white}
                                accessible={false}
                            />
                        )}

                        <Text style={styles.submitButtonText}>
                            {isSubmitting
                                ? 'Enviando…'
                                : 'Enviar avistamiento'}
                        </Text>
                    </Pressable>
                </View>            )}
            <AppNotice
                visible={notice !== null}
                title={notice?.title ?? ''}
                message={notice?.message ?? ''}
                variant="error"
                onClose={() => setNotice(null)}
            />
        </SafeAreaView>
    );
};