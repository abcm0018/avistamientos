import type { PhotoCaptureTime } from './photoCaptureTime';
import type { SightingType } from './sighting';
import type { SightingTime } from './sightingTime';

/** Declaración temporal del ciudadano, independiente del EXIF. */
export type SightingTimeMetadata =
    | { status: 'not-provided' }
    | Exclude<SightingTime, { status: 'pending' }>;

type CommonMetadata = {
    schemaVersion: 2;

    /**
     * Instante UTC del dispositivo al preparar el envío lógico.
     * Se genera una vez y se conserva durante sus reintentos.
     * No es la fecha de captura, avistamiento ni recepción.
     */
    submissionCreatedAt: string;

    /** Fecha EXIF candidata o desconocida, tanto en cámara como galería. */
    photoCaptureTime: PhotoCaptureTime;

    sightingType: SightingType;
    observations?: string;
};

/** Contrato provisional: todavía no sustituye al contrato de envío activo. */
export type SightingMetadataV2 = CommonMetadata & (
    | {
        photoSource: 'camera';

        location: {
            source: 'gps';
            latitude: number;
            longitude: number;

            /** Precisión estimada en metros. */
            accuracy: number;

            /** Instante UTC de la medición GPS. */
            measuredAt: string;
        };

        /** Instante UTC de regreso de la cámara; no es el del disparo. */
        captureReturnedAt: string;

        /** El recorrido actual de cámara no solicita esta declaración. */
        sightingTime: { status: 'not-provided' };
    }
    | {
        photoSource: 'gallery';

        location: {
            source: 'manual';
            latitude: number;
            longitude: number;
        };

        captureReturnedAt: null;
        sightingTime: SightingTimeMetadata;
    }
);