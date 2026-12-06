import type {
    SightingDraft,
    ValidatedSightingDraft,
} from '@/types/sighting';
import type {
    SightingMetadataV2,
    SightingTimeMetadata,
} from '@/types/sightingMetadataV2';

type MetadataContent =
    | Omit<
        Extract<SightingMetadataV2, { photoSource: 'camera' }>,
        'submissionCreatedAt'
    >
    | Omit<
        Extract<SightingMetadataV2, { photoSource: 'gallery' }>,
        'submissionCreatedAt'
    >;

/**
 * Prepara el contenido estable.
 * La identidad del envío añadirá submissionCreatedAt.
 */
export function prepareSightingMetadata(
    draft: ValidatedSightingDraft
): MetadataContent {
    const observations = draft.observations?.trim();

    const common = {
        schemaVersion: 2 as const,
        photoCaptureTime: { ...draft.photoCaptureTime },
        sightingType: draft.sightingType,
        ...(observations ? { observations } : {}),
    };

    if (draft.photoSource === 'camera') {
        const { measurement } = draft.location;
        const { latitude, longitude, accuracy } = measurement.coords;

        if (accuracy === null) {
            throw new Error('Falta la precisión de la ubicación GPS.');
        }

        return {
            ...common,
            photoSource: 'camera',
            location: {
                source: 'gps',
                latitude,
                longitude,
                accuracy,
                measuredAt: new Date(
                    measurement.timestamp
                ).toISOString(),
            },
            captureReturnedAt: draft.captureReturnedAt,
            sightingTime: { status: 'not-provided' },
        };
    }

    return {
        ...common,
        photoSource: 'gallery',
        location: {
            source: 'manual',
            latitude: draft.location.coords.latitude,
            longitude: draft.location.coords.longitude,
        },
        captureReturnedAt: null,
        sightingTime: prepareSightingTimeMetadata(draft),
    };
}

/** Prepara la declaración temporal; no confirma ni convierte el EXIF. */
export function prepareSightingTimeMetadata(
    draft: SightingDraft
): SightingTimeMetadata {
    if (draft.photoSource === 'camera') {
        return { status: 'not-provided' };
    }

    const time = draft.sightingTime;

    switch (time.status) {
        case 'pending':
            return { status: 'not-provided' };

        case 'unknown':
            return { status: 'unknown' };

        case 'provided':
            if (time.precision === 'date') {
                return {
                    status: 'provided',
                    precision: 'date',
                    source: time.source,
                    localDate: time.localDate,
                };
            }

            if (time.precision === 'date-time') {
                return {
                    status: 'provided',
                    precision: 'date-time',
                    source: time.source,
                    localDate: time.localDate,
                    localTime: time.localTime,
                    timeZone: time.timeZone,
                    utcOffsetMinutes: time.utcOffsetMinutes,
                };
            }

            throw new Error('Precisión temporal no reconocida.');

        default:
            throw new Error('Estado temporal no reconocido.');
    }
}