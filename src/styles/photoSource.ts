import { ColorsApp } from '@/constants/theme';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: ColorsApp.white,
    },
    scroll: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 560,
        alignSelf: 'center',
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 32,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 32,
    },
    backButton: {
        width: 48,
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 24,
    },
    title: {
        flex: 1,
        minWidth: 0,
        fontSize: 22,
        fontWeight: '700',
        color: ColorsApp.text,
        textAlign: 'center',
    },
    headerSpacer: {
        width: 48,
    },
    options: {
        gap: 20,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 176,
        padding: 24,
        gap: 16,
        borderRadius: 18,
        backgroundColor: ColorsApp.primaryLight,
    },
    optionContent: {
        flex: 1,
        minWidth: 0,
    },
    optionIcon: {
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    optionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: ColorsApp.text,
        marginBottom: 6,
    },
    optionDescription: {
        fontSize: 16,
        lineHeight: 24,
        color: ColorsApp.text,
    },
    chevron: {
        width: 24,
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pressed: {
        opacity: 0.8,
    },
    disabled: {
        opacity: 0.6,
    },
    progress: {
        marginTop: 24,
        alignItems: 'center',
        gap: 12,
    },
    progressText: {
        fontSize: 16,
        lineHeight: 24,
        color: ColorsApp.text,
        textAlign: 'center',
    },
});