import type {
    SightingDraft,
    SightingValidationResult,
} from '@/types/sighting';
import type { SightingTime } from '@/types/sightingTime';
import { isValidPhotoLocation } from './location';

function validDate(value: string): boolean {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) return false;

    const [, y, m, d] = match;
    const year = Number(y);
    const month = Number(m);
    const day = Number(d);

    const leap =
        year % 4 === 0 &&
        (year % 100 !== 0 || year % 400 === 0);

    const days = [
        31, leap ? 29 : 28, 31, 30, 31, 30,
        31, 31, 30, 31, 30, 31,
    ];

    return (
        year >= 1 &&
        month >= 1 &&
        month <= 12 &&
        day >= 1 &&
        day <= days[month - 1]
    );
}

function validTime(value: string): boolean {
    return /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value);
}

function validOffset(value: number | null): boolean {
    return (
        value === null ||
        (
            Number.isInteger(value) &&
            value >= -840 &&
            value <= 840
        )
    );
}

function validDeclaredTime(time: SightingTime): boolean {
    if (time.status === 'pending' || time.status === 'unknown') {
        return true;
    }

    if (
        time.status !== 'provided' ||
        !validDate(time.localDate)
    ) {
        return false;
    }

    if (
        time.source !== 'user' &&
        time.source !== 'photo-confirmed'
    ) {
        return false;
    }

    if (time.precision === 'date') return true;

    if (
        time.precision !== 'date-time' ||
        !validTime(time.localTime) ||
        !validOffset(time.utcOffsetMinutes)
    ) {
        return false;
    }

    if (time.timeZone !== null) {
        try {
            new Intl.DateTimeFormat('es', {
                timeZone: time.timeZone,
            });
        } catch {
            return false;
        }
    }

    return true;
}

export function validateSightingDraft(
    draft: SightingDraft | null
): SightingValidationResult {
    const fail = (
        message: string
    ): SightingValidationResult => ({
        ok: false,
        message,
    });

    if (!draft) {
        return fail('No hay un avistamiento en preparación.');
    }

    if (!draft.photo?.uri?.trim()) {
        return fail('Debes incorporar una fotografía.');
    }

    if (draft.photoAccepted !== true) {
        return fail('Debes aceptar la fotografía antes de enviar.');
    }

    const sightingType = draft.sightingType;

    if (sightingType !== 'adult' && sightingType !== 'nest') {
        return fail('Selecciona Individuo o Nido.');
    }

    const location = draft.location;

    if (!location) {
        return fail(
            'Debes indicar el lugar del avistamiento antes de enviar.'
        );
    }

    const coords =
        location.source === 'gps'
            ? location.measurement.coords
            : location.coords;

    if (
        !Number.isFinite(coords.latitude) ||
        !Number.isFinite(coords.longitude) ||
        Math.abs(coords.latitude) > 90 ||
        Math.abs(coords.longitude) > 180
    ) {
        return fail('La ubicación del avistamiento no es válida.');
    }

    const capture = draft.photoCaptureTime;

    if (capture.status === 'candidate') {
        const parts = capture.localDateTime.split('T');

        if (
            capture.source !== 'exif-original' ||
            parts.length !== 2 ||
            !validDate(parts[0]) ||
            !validTime(parts[1]) ||
            parts[1].length !== 8 ||
            !validOffset(capture.utcOffsetMinutes)
        ) {
            return fail(
                'La fecha de la fotografía no tiene un formato válido.'
            );
        }
    } else if (capture.status !== 'unknown') {
        return fail(
            'El estado de la fecha de la fotografía no es válido.'
        );
    }

    if (draft.photoSource === 'camera') {
        if (location.source !== 'gps') {
            return fail(
                'La fotografía de cámara necesita su ubicación GPS.'
            );
        }

        const returnedAt = Date.parse(draft.captureReturnedAt);

        if (
            !Number.isFinite(returnedAt) ||
            !Number.isFinite(
                new Date(location.measurement.timestamp).getTime()
            ) ||
            !isValidPhotoLocation(location.measurement, returnedAt)
        ) {
            return fail(
                'La ubicación asociada a la fotografía no cumple los requisitos de antigüedad o precisión. Vuelve al inicio para obtener una nueva ubicación y fotografía.'
            );
        }

        return {
            ok: true,
            draft: {
                ...draft,
                location,
                photoAccepted: true,
                sightingType,
            },
        };
    }

    if (location.source !== 'manual') {
        return fail(
            'Indica en el mapa el lugar del avistamiento de esta fotografía.'
        );
    }

    if (
        draft.captureReturnedAt !== null ||
        !validDeclaredTime(draft.sightingTime)
    ) {
        return fail(
            'Revisa la fecha y la hora indicadas para el avistamiento.'
        );
    }

    return {
        ok: true,
        draft: {
            ...draft,
            location,
            photoAccepted: true,
            sightingType,
        },
    };
}