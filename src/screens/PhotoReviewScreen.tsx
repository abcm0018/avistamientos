import { ColorsApp } from '@/constants/theme';
import { useSighting } from '@/hooks/useSighting';
import { ROUTES } from '@/navigation/routes';
import { capturePhoto } from '@/services/camera';
import { selectGalleryPhoto } from '@/services/gallery';
import { isValidPhotoLocation, obtainLocation } from '@/services/location';
import { styles } from '@/styles/checkFoto';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const PhotoReviewScreen = () => {
    const { draft, saveDraft, clearDraft } = useSighting();
    const [hasImageError, setHasImageError] = useState(false);
    const [isRetaking, setIsRetaking] = useState(false);
    const retakeInProgress = useRef(false);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [galleryError, setGalleryError] = useState<string | null>(null);
    const [photoRevision, setPhotoRevision] = useState(0);
    const reviewSession = useRef(0);

    useFocusEffect(
        useCallback(() => {
            reviewSession.current += 1;

            return () => {
                reviewSession.current += 1;
            };
        }, [])
    );

    const isGalleryPhoto = draft?.photoSource === 'gallery';

    const canAccept =
    draft !== null &&
    isImageLoaded &&
    !hasImageError &&
    !isRetaking;

    function handleAccept(){
        if(!canAccept || draft === null){
            return;
        }

        saveDraft({
            ...draft,
            photoAccepted: true,
        })
        router.push(
            draft.photoSource === 'gallery'
                ? ROUTES.sightingLocation
                : ROUTES.sighting
        );
    }

    function handleBack(){
        if(router.canGoBack()){
            router.back();
        } else{
            router.replace(ROUTES.home);
        }
    }
    async function handleRetake(){
        if (draft === null || retakeInProgress.current){
            return;
        }

        retakeInProgress.current = true;
        setIsRetaking(true);

        try{

            setGalleryError(null);

            if (draft.photoSource === 'gallery') {
                const galleryResult = await selectGalleryPhoto();

                switch (galleryResult.status) {
                    case 'selected':
                        setIsImageLoaded(false);
                        setHasImageError(false);
                        setPhotoRevision((previous) => previous + 1);

                        saveDraft({
                            ...draft,
                            photoSource: 'gallery',
                            photo: galleryResult.photo,
                            location: null,
                            captureReturnedAt: null,
                            photoCaptureTime: galleryResult.photoCaptureTime,
                            sightingTime: {
                                status: 'pending',
                            },
                            photoAccepted: false,
                        });
                        break;

                    case 'cancelled':
                        break;

                    case 'permission-denied':
                        setGalleryError(
                            galleryResult.canAskAgain
                                ? 'No se ha autorizado el acceso a la fotografía. Vuelve a intentarlo.'
                                : 'No se ha autorizado el acceso a la fotografía. Revisa los permisos de la aplicación en los ajustes del dispositivo.'
                        );
                        break;

                    case 'error':
                        setGalleryError(
                            'No hemos podido cambiar la fotografía. Conservamos la anterior; vuelve a intentarlo.'
                        );
                        break;
                }

                return;
            }
            if (AppState.currentState !== 'active') return;

            const session = reviewSession.current;

            const locationResult = await obtainLocation({
                forPhoto: true,
            });

            if (
                session !== reviewSession.current ||
                AppState.currentState !== 'active'
            ) return;

            if (!locationResult.ok) {
                const message =
                    locationResult.reason === 'permission-denied'
                        ? 'Necesitamos permiso de ubicación para repetir la fotografía. Revisa los permisos y vuelve a intentarlo.'
                        : locationResult.reason === 'services-disabled'
                            ? 'Activa la ubicación del teléfono y vuelve a intentarlo.'
                            : locationResult.reason === 'invalid-coordinates'
                                ? 'No hemos obtenido una ubicación reciente y suficientemente precisa. Vuelve a intentarlo en un lugar con mejor recepción.'
                                : 'No hemos podido obtener tu ubicación. Vuelve a intentarlo.';

                Alert.alert(
                    'No se pudo repetir la fotografía',
                    message +
                        ' Conservamos la fotografía y los datos anteriores.'
                );

                return;
            }

            const captureLocation = locationResult.location;
            const result = await capturePhoto();

            if (session !== reviewSession.current) return;

            switch (result.status) {
                case 'captured':
                    if (!isValidPhotoLocation(
                        captureLocation,
                        Date.parse(result.captureReturnedAt)
                    )) {
                        Alert.alert(
                            'La ubicación ya no es válida',
                            'No hemos sustituido la fotografía anterior. Repite la captura para obtener una ubicación reciente.'
                        );

                        return;
                    }

                    setIsImageLoaded(false);
                    setHasImageError(false);
                    setPhotoRevision((previous) => previous + 1);

                    saveDraft({
                        ...draft,
                        photoSource: 'camera',
                        location: {
                            source: 'gps',
                            measurement: captureLocation,
                        },
                        photo: result.photo,
                        captureReturnedAt: result.captureReturnedAt,
                        photoCaptureTime: result.photoCaptureTime,
                        photoAccepted: false,
                    });
                    break;

                case 'cancelled':
                    break;

                case 'permission-denied':
                case 'error':
                    router.replace({
                        pathname: ROUTES.camera,
                        params: {
                            mode: 'retake',
                            reason: result.status,
                            ...(result.status === 'permission-denied'
                                ? {
                                    canAskAgain: String(
                                        result.canAskAgain
                                    ),
                                }
                                : {}),
                        },
                    });
                    break;
            }
        } finally {
            retakeInProgress.current = false;
            setIsRetaking(false);
        }
    }

    function handleDiscard() {
        Alert.alert(
            'Descartar avistamiento',
            'Se descartarán la fotografía y la ubicación de este borrador.',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Descartar',
                    style: 'destructive',
                    onPress: () => {
                        clearDraft();
                        router.replace(ROUTES.home);
                    },
                },
            ]
        );
    }
  return (
    <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Pressable
                    style={styles.backButton}
                    accessibilityRole='button'
                    accessibilityLabel='Volver'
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
                <Text style={styles.title}>Revisar fotografía</Text>
            </View>
            {draft === null ? (
                <Text style={styles.message}>
                    No hay una fotografía para revisar.
                    Vuelve al inicio para comunicar un avistamiento.
                </Text>
                ):(
                    <>
                        <View style={styles.photoFrame}>

                            <Image
                                source={{ uri: draft.photo.uri }}
                                key={`${draft.photo.uri}:${photoRevision}`}
                                style={styles.photo}
                                contentFit="contain"
                                accessible
                                accessibilityLabel={
                                    isGalleryPhoto
                                        ? 'Fotografía del avistamiento seleccionada de la galería'
                                        : 'Fotografía capturada del avistamiento'
                                }
                                onLoad={() => {
                                    setIsImageLoaded(true);
                                    setHasImageError(false);
                                }}
                                onError={() => {
                                    setIsImageLoaded(false);
                                    setHasImageError(true);
                                }}
                            />
                            <Pressable
                                style={styles.discardButton}
                                accessibilityRole="button"
                                accessibilityLabel="Descartar avistamiento"
                                disabled={isRetaking}
                                onPress={handleDiscard}
                            >
                                <SymbolView
                                    name={{
                                        ios: 'trash',
                                        android: 'delete',
                                        web: 'delete',
                                    }}
                                    size={26}
                                    tintColor="#C62828"
                                    accessible={false}
                                />
                            </Pressable>
                        </View>
                            {hasImageError && (
                                <Text style={styles.message} accessibilityRole='alert'>
                                    No se ha podido cargar la fotografía.
                                </Text>
                            )}
                            {galleryError !== null && (
                            <Text style={styles.message} accessibilityRole="alert">
                                {galleryError}
                            </Text>
)}
                            <View style={styles.actions}>
                                <Pressable
                                    style={[
                                        styles.acceptButton,
                                        !canAccept && styles.disabledButton,
                                    ]}
                                    accessibilityRole="button"
                                    disabled={!canAccept}
                                    accessibilityState={{ disabled: !canAccept }}
                                    onPress={handleAccept}
                                >
                                    <SymbolView
                                        name={{
                                            ios: 'checkmark',
                                            android: 'check',
                                            web: 'check',
                                        }}
                                        size={26}
                                        tintColor={ColorsApp.white}
                                        accessible={false}
                                    />

                                    <Text style={styles.acceptButtonText}>
                                        Aceptar fotografía
                                    </Text>
                                </Pressable>
                                <Pressable
                                    style={styles.repeatButton}
                                    accessibilityRole="button"
                                    disabled={isRetaking}
                                    accessibilityState={{
                                        disabled: isRetaking,
                                        busy: isRetaking,
                                    }}
                                    onPress={handleRetake}
                                >
                                    {isRetaking ? (
                                        <ActivityIndicator color={ColorsApp.primary} />
                                    ) : (
                                        <SymbolView
                                            name={{
                                                ios: 'arrow.clockwise',
                                                android: 'refresh',
                                                web: 'refresh',
                                            }}
                                            size={26}
                                            tintColor={ColorsApp.text}
                                            accessible={false}
                                        />
                                    )}

                                    <Text style={styles.repeatButtonText}>
                                        { isRetaking
                                            ? isGalleryPhoto
                                                ? 'Galería en curso…'
                                                : 'Cámara en curso…'
                                            : isGalleryPhoto
                                                ? 'Cambiar fotografía'
                                                : 'Repetir fotografía'
                                        }
                                    </Text>
                                </Pressable>
                        </View>
                    </>
                )}
        </ScrollView>
    </SafeAreaView>
  )
}
