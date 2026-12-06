import { ColorsApp } from '@/constants/theme';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: ColorsApp.white,
    },
    content: {
        flexGrow: 1,
        padding: 20,
        gap: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    backButton: {
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        flex: 1,
        fontSize: 22,
        fontWeight: '700',
        color: ColorsApp.text,
    },
    mapFrame: {
        height: 360,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: ColorsApp.background,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    notice: {
        padding: 16,
        borderRadius: 14,
        backgroundColor: ColorsApp.primaryLight,
    },
    message: {
        fontSize: 16,
        lineHeight: 24,
        color: ColorsApp.text,
    },
    button: {
        minHeight: 56,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: ColorsApp.primary,
    },
    buttonText: {
        fontSize: 17,
        fontWeight: '600',
        color: ColorsApp.white,
        textAlign: 'center',
    },
    disabled: {
        opacity: 0.5,
    },
    scroll: {
        flex: 1,
    },
    footer: {
        flexShrink: 0,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 12,
        borderTopWidth: 1,
        borderTopColor: ColorsApp.primaryLight,
        backgroundColor: ColorsApp.white,
    },

    recenterButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: ColorsApp.white,
        borderWidth: 1,
        borderColor: '#D5DDD6',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
        zIndex: 1,
    },
    mapLegend: {
        position: 'absolute',
        left: 12,
        bottom: 36,
        maxWidth: '90%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 14,
        backgroundColor: ColorsApp.white,
        zIndex: 1,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    legendDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    legendGpsDot: {
        backgroundColor: 'blue',
    },
    legendSightingDot: {
        backgroundColor: ColorsApp.primary,
    },
    legendText: {
        fontSize: 14,
        color: ColorsApp.text,
    },
});