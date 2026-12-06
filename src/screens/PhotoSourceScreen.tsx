import { AppNotice } from '@/components/AppNotice';
import { ColorsApp } from '@/constants/theme';
import { useReportSighting } from '@/hooks/useReportSighting';
import { ROUTES } from '@/navigation/routes';
import { styles } from '@/styles/photoSource';
import { router } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { SymbolView } from 'expo-symbols';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PhotoSourceScreen() {
    const {
        isLoading,
        isCameraActive,
        isGalleryActive,
        isBusy,
        galleryError,
        clearGalleryError,
        handleReportPress,
        handleGalleryPress,
    } = useReportSighting();

    usePreventRemove(isBusy, () => {});

    const progressMessage = isLoading
        ? 'Obteniendo ubicación…'
        : isCameraActive
            ? 'Cámara en curso…'
            : isGalleryActive
                ? 'Galería en curso…'
                : '';

    function handleBack() {
        if (isBusy) {
            return;
        }

        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace(ROUTES.home);
        }
    }

    function handleCameraPress() {
        clearGalleryError();
        void handleReportPress();
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
            >
                <View style={styles.header}>
                    <Pressable
                        style={({ pressed }) => [
                            styles.backButton,
                            pressed && styles.pressed,
                            isBusy && styles.disabled,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel="Volver"
                        disabled={isBusy}
                        accessibilityState={{ disabled: isBusy }}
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
                        Añadir fotografía
                    </Text>

                    <View
                        style={styles.headerSpacer}
                        accessible={false}
                    />
                </View>

                <View style={styles.options}>
                    <Pressable
                        style={({ pressed }) => [
                            styles.option,
                            pressed && styles.pressed,
                            isBusy && styles.disabled,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel="Hacer fotografía"
                        accessibilityHint="Obtiene tu ubicación y abre la cámara"
                        disabled={isBusy}
                        accessibilityState={{
                            disabled: isBusy,
                            busy: isLoading || isCameraActive,
                        }}
                        onPress={handleCameraPress}
                    >
                        <View style={styles.optionContent}>
                            <View style={styles.optionIcon}>
                                <SymbolView
                                    name={{
                                        ios: 'camera.fill',
                                        android: 'photo_camera',
                                        web: 'photo_camera',
                                    }}
                                    size={44}
                                    tintColor={ColorsApp.primary}
                                    accessible={false}
                                />
                            </View>

                            <Text style={styles.optionTitle}>
                                Hacer fotografía
                            </Text>

                            <Text style={styles.optionDescription}>
                                Utiliza la cámara de tu móvil
                            </Text>
                        </View>

                        <View style={styles.chevron}>
                            <SymbolView
                                name={{
                                    ios: 'chevron.right',
                                    android: 'chevron_right',
                                    web: 'chevron_right',
                                }}
                                size={26}
                                tintColor={ColorsApp.text}
                                accessible={false}
                            />
                        </View>
                    </Pressable>

                    <Pressable
                        style={({ pressed }) => [
                            styles.option,
                            pressed && styles.pressed,
                            isBusy && styles.disabled,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel="Elegir de la galería"
                        accessibilityHint="Abre el selector para elegir una fotografía guardada"
                        disabled={isBusy}
                        accessibilityState={{
                            disabled: isBusy,
                            busy: isGalleryActive,
                        }}
                        onPress={handleGalleryPress}
                    >
                        <View style={styles.optionContent}>
                            <View style={styles.optionIcon}>
                                <SymbolView
                                    name={{
                                        ios: 'photo',
                                        android: 'image',
                                        web: 'image',
                                    }}
                                    size={44}
                                    tintColor={ColorsApp.primary}
                                    accessible={false}
                                />
                            </View>

                            <Text style={styles.optionTitle}>
                                Elegir de la galería
                            </Text>

                            <Text style={styles.optionDescription}>
                                Selecciona una fotografía guardada
                            </Text>
                        </View>

                        <View style={styles.chevron}>
                            <SymbolView
                                name={{
                                    ios: 'chevron.right',
                                    android: 'chevron_right',
                                    web: 'chevron_right',
                                }}
                                size={26}
                                tintColor={ColorsApp.text}
                                accessible={false}
                            />
                        </View>
                    </Pressable>
                </View>

                {isBusy && (
                    <View style={styles.progress}>
                        <ActivityIndicator color={ColorsApp.primary} />

                        <Text
                            style={styles.progressText}
                            accessibilityLiveRegion="polite"
                        >
                            {progressMessage}
                        </Text>
                    </View>
                )}
            </ScrollView>

            <AppNotice
                visible={galleryError !== null}
                title="No se pudo seleccionar la fotografía"
                message={galleryError ?? ''}
                variant="error"
                onClose={clearGalleryError}
            />
        </SafeAreaView>
    );
}