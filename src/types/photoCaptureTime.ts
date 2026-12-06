/**
 * Fecha de captura candidata, no fecha confirmada del avistamiento.
 */
export type PhotoCaptureTime =
    | {
        status: 'unknown';
    }
    | {
        status: 'candidate';
        source: 'exif-original';

        /** YYYY-MM-DDTHH:mm:ss, sin Z ni desplazamiento. */
        localDateTime: string;

        /**
         * Hora local menos UTC, en minutos.
         * null: desconocido. 0: UTC. 120: +02:00.
         */
        utcOffsetMinutes: number | null;
    };