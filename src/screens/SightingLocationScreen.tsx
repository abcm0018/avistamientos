import { ROUTES } from '@/navigation/routes';
import { styles } from '@/services/sightingLocation';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SightingLocationScreen() {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.content}>
                <Text style={styles.title} accessibilityRole="header">
                    Lugar del avistamiento
                </Text>

                <Text style={styles.message}>
                    La selección del lugar en el mapa está disponible
                    en la aplicación móvil.
                </Text>

                <Pressable
                    style={styles.button}
                    accessibilityRole="button"
                    onPress={() => {
                        if (router.canGoBack()) {
                            router.back();
                        } else {
                            router.replace(ROUTES.photoReview);
                        }
                    }}
                >
                    <Text style={styles.buttonText}>
                        Volver a la fotografía
                    </Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}