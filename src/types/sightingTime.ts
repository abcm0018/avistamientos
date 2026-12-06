/**
 * Procedencia de la fecha indicada para el avistamiento.
 *
 * photo-confirmed: el ciudadano ha confirmado expresamente
 * que la fecha de la fotografía corresponde al avistamiento.
 */

export type SightingTimeSource =   'user' | 'photo-confirmed';

/**
 * Información temporal declarada por el ciudadano.
 * No implica validación científica ni exactitud del reloj.
 */

export type SightingTime =
    | {
        /** El ciudadano todavía no ha indicado la información temporal. */
        status: 'pending';
    }
    | {
        /** El ciudadano ha indicado expresamente que no recuerda la fecha. */
        status: 'unknown';
    }
    | {
        status: 'provided';
        precision: 'date';
        source: SightingTimeSource;

        /** YYYY-MM-DD. No se inventa una hora. */
        localDate: string;
    }
    | {
        status: 'provided';
        precision: 'date-time';
        source: SightingTimeSource;

        /** YYYY-MM-DD. */
        localDate: string;

        /**
         * HH:mm o HH:mm:ss, según la precisión disponible.
         * Sin Z ni desplazamiento UTC.
         */
        localTime: string;

        /**
         * Zona IANA del momento y lugar del avistamiento,
         * solo si está establecida. Ejemplo: Europe/Madrid.
         * No se copia automáticamente del teléfono.
         */
        timeZone: string | null;

        /**
         * Hora local menos UTC, en minutos, para ese momento.
         * null: desconocido. 0: UTC. 120: +02:00.
         */
        utcOffsetMinutes: number | null;
    };