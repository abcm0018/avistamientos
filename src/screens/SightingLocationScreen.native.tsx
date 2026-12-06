import { ColorsApp } from '@/constants/theme';
import { useLocationRequest } from '@/hooks/useLocationRequest';
import { useSighting } from '@/hooks/useSighting';
import { ROUTES } from '@/navigation/routes';
import { styles } from '@/services/sightingLocation';

import type { SightingLocation } from '@/types/location';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

type Coordinates =
    Extract<SightingLocation, { source: 'manual' }>['coords'];

// Vista inicial orientativa. No representa un lugar seleccionado.
const INITIAL_REGION = {
    latitude: 40,
    longitude: -4,
    latitudeDelta: 12,
    longitudeDelta: 12,
};

function hasValidCoordinates(
    coordinates: Coordinates | null
): coordinates is Coordinates {
    return (
        coordinates !== null &&
        Number.isFinite(coordinates.latitude) &&
        Number.isFinite(coordinates.longitude) &&
        coordinates.latitude >= -90 &&
        coordinates.latitude <= 90 &&
        coordinates.longitude >= -180 &&
        coordinates.longitude <= 180
    );
}

export default function SightingLocationScreen() {
    const { draft, saveDraft } = useSighting();
    const [isMapReady, setIsMapReady] = useState(false);

    const mapRef = useRef<MapView | null>(null);
    const { isLoading: isLocating, requestLocation } = useLocationRequest();

    const [referenceCoordinates, setReferenceCoordinates] =
        useState<Coordinates | null>(null);

    const [locationMessage, setLocationMessage] =
        useState<string | null>(null);

    const [selectedCoordinates, setSelectedCoordinates] =
        useState<Coordinates | null>(() => {
            if (
                draft?.photoSource === 'gallery' &&
                draft.location?.source === 'manual' &&
                hasValidCoordinates(draft.location.coords)
            ) {
                return { ...draft.location.coords };
            }

            return null;
        });

    const [initialRegion] = useState(() =>
        selectedCoordinates
            ? {
                ...selectedCoordinates,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
            }
            : INITIAL_REGION
    );

    const canUseMap =
        draft?.photoSource === 'gallery' &&
        draft.photoAccepted === true;

    const canConfirm =
        canUseMap &&
        isMapReady &&
        hasValidCoordinates(selectedCoordinates);

    const mountedRef = useRef(false);
    const initialLocationRequestedRef = useRef(false);
    const userInteractedRef = useRef(false);
    const mapTouchPendingRef = useRef(false);

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    function handleBack() {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace(ROUTES.photoReview);
        }
    }

    const locateAndCenter = useCallback(
        async (automatic: boolean) => {
            if (!isMapReady || !canUseMap) {
                return;
            }

            // Consultar el GPS nunca autoriza una selección.
            mapTouchPendingRef.current = false;
            setLocationMessage(null);

            const result = await requestLocation();

            if (
                !mountedRef.current ||
                result === null ||
                mapRef.current === null
            ) {
                return;
            }

            if (!result.ok) {
                setLocationMessage(
                    result.reason === 'permission-denied'
                        ? 'Sin permiso de ubicación. Selecciona el lugar en el mapa.'
                        : result.reason === 'services-disabled'
                            ? 'GPS desactivado. Selecciona el lugar en el mapa.'
                            : 'No se pudo obtener el GPS. Selecciona el lugar en el mapa.'
                );
                return;
            }

            const { latitude, longitude } = result.location.coords;
            const coordinates = { latitude, longitude };

            if (!hasValidCoordinates(coordinates)) {
                setLocationMessage(
                    'Ubicación GPS no válida. Selecciona el lugar en el mapa.'
                );
                return;
            }

            setReferenceCoordinates(coordinates);

            // Si el usuario ya está explorando, no desplazar su vista
            // cuando termine la consulta automática.
            if (automatic && userInteractedRef.current) {
                return;
            }

            mapTouchPendingRef.current = false;

            mapRef.current.animateToRegion(
                {
                    ...coordinates,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                },
                500
            );
        },
        [canUseMap, isMapReady, requestLocation]
    );

    useEffect(() => {
        if (
            !canUseMap ||
            !isMapReady ||
            initialLocationRequestedRef.current
        ) {
            return;
        }

        initialLocationRequestedRef.current = true;
        void locateAndCenter(true);
    }, [canUseMap, isMapReady, locateAndCenter]);

    function handleLocateUser() {
        userInteractedRef.current = true;
        mapTouchPendingRef.current = false;

        if (!isLocating) {
            void locateAndCenter(false);
        }
    }

    function selectFromMapTouch(coordinates: Coordinates) {
        // Un evento del mapa, por sí solo, no basta para seleccionar.
        if (!mapTouchPendingRef.current) {
            return;
        }

        // Consumir el toque evita procesar dos veces el evento
        // del marcador y su propagación al mapa.
        mapTouchPendingRef.current = false;

        if (!hasValidCoordinates(coordinates)) {
            return;
        }

        userInteractedRef.current = true;
        setSelectedCoordinates({ ...coordinates });
    }

    function handleConfirm() {
        if (
            !isMapReady ||
            draft?.photoSource !== 'gallery' ||
            !draft.photoAccepted ||
            !hasValidCoordinates(selectedCoordinates)
        ) {
            return;
        }

        saveDraft({
            ...draft,
            location: {
                source: 'manual',
                coords: {
                    latitude: selectedCoordinates.latitude,
                    longitude: selectedCoordinates.longitude,
                },
            },
        });

        router.navigate(ROUTES.sighting);
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
            >
                <View style={styles.header}>
                    <Pressable
                        style={styles.backButton}
                        accessibilityRole="button"
                        accessibilityLabel="Volver a revisar la fotografía"
                        onPress={handleBack}
                    >
                        <SymbolView
                            name={{
                                ios: 'chevron.left',
                                android: 'chevron_left',
                                web: 'chevron_left',
                            }}
                            size={26}
                            tintColor={ColorsApp.text}
                            accessible={false}
                        />
                    </Pressable>

                    <Text
                        style={styles.title}
                        accessibilityRole="header"
                    >
                        ¿Dónde viste la avispa?
                    </Text>
                </View>

                {!canUseMap ? (
                    <Text style={styles.message}>
                        Primero selecciona y acepta una fotografía
                        de la galería.
                    </Text>
                ) : (
                    <>
                        <Text style={styles.message}>
                            Toca en el mapa el lugar donde viste la avispa.
                            Puedes cambiarlo cuando quieras.
                        </Text>

                        {locationMessage !== null && (
                            <Text
                                style={styles.message}
                                accessibilityLiveRegion="polite"
                            >
                                {locationMessage}
                            </Text>
                        )}

                        <View style={styles.mapFrame}>
                            <MapView
                                ref={mapRef}
                                style={styles.map}
                                provider={PROVIDER_GOOGLE}
                                initialRegion={initialRegion}
                                showsUserLocation={false}
                                showsMyLocationButton={false}
                                toolbarEnabled={false}
                                onMapReady={() => setIsMapReady(true)}
                                onTouchStart={() => {
                                    userInteractedRef.current = true;
                                    mapTouchPendingRef.current = true;
                                }}
                                onTouchCancel={() => {
                                    mapTouchPendingRef.current = false;
                                }}
                                onPanDrag={() => {
                                    userInteractedRef.current = true;
                                    mapTouchPendingRef.current = false;
                                }}
                                onPress={(event) => {
                                    const { action, coordinate } = event.nativeEvent;

                                    if (
                                        action !== undefined &&
                                        action !== "press" &&
                                        action !== "marker-press"
                                    ) {
                                        return;
                                    }

                                    selectFromMapTouch(coordinate);
                                }}
                                onMarkerPress={(event) => {
                                    selectFromMapTouch(event.nativeEvent.coordinate);
                                }}
                                moveOnMarkerPress={false}
                            >
                                {referenceCoordinates !== null && (
                                    <Marker
                                        coordinate={referenceCoordinates}
                                        pinColor="blue"
                                    />
                                )}
                                {selectedCoordinates !== null && (
                                    <Marker
                                        coordinate={selectedCoordinates}
                                        pinColor={ColorsApp.primary}
                                    />
                                )}
                            </MapView>

                            <Pressable
                                style={[
                                    styles.recenterButton,
                                    (!isMapReady || isLocating) && styles.disabled,
                                ]}
                                accessibilityRole="button"
                                accessibilityLabel={
                                    isLocating
                                        ? 'Obteniendo tu ubicación'
                                        : 'Centrar en mi ubicación'
                                }
                                accessibilityHint="Centra el mapa sin seleccionar el lugar del avistamiento"
                                accessibilityState={{
                                    disabled: !isMapReady || isLocating,
                                    busy: isLocating,
                                }}
                                disabled={!isMapReady || isLocating}
                                onPressIn={() => {
                                    userInteractedRef.current = true;
                                    mapTouchPendingRef.current = false;
                                }}
                                onPress={handleLocateUser}
                            >
                                {isLocating ? (
                                    <ActivityIndicator
                                        size="small"
                                        color={ColorsApp.primary}
                                    />
                                ) : (
                                    <SymbolView
                                        name={{
                                            ios: 'location.viewfinder',
                                            android: 'my_location',
                                            web: 'my_location',
                                        }}
                                        size={26}
                                        tintColor={ColorsApp.primary}
                                        accessible={false}
                                    />
                                )}
                            </Pressable>

                            <View
                                style={styles.mapLegend}
                                pointerEvents="none"
                                accessible
                                accessibilityLabel="Azul: tu posición GPS aproximada. Verde: lugar del avistamiento seleccionado."
                            >
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, styles.legendGpsDot]} />
                                    <Text style={styles.legendText}>Tu GPS</Text>
                                </View>

                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, styles.legendSightingDot]} />
                                    <Text style={styles.legendText}>Avistamiento</Text>
                                </View>
                            </View>
                        </View>

                        <Text
                            style={styles.message}
                            accessibilityLiveRegion="polite"
                        >
                            {!isMapReady
                                ? 'Preparando el mapa…'
                                : selectedCoordinates === null
                                    ? 'Toca el mapa para seleccionar el lugar.'
                                    : 'Punto del avistamiento seleccionado '}
                        </Text>
                    </>
                )}
            </ScrollView>

            {canUseMap && (
                <View style={styles.footer}>
                    <Pressable
                        style={[
                            styles.button,
                            !canConfirm && styles.disabled,
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: !canConfirm }}
                        disabled={!canConfirm}
                        onPress={handleConfirm}
                    >
                        <Text style={styles.buttonText}>
                            Confirmar ubicación
                        </Text>
                    </Pressable>
                </View>
            )}
        </SafeAreaView>
    );
}