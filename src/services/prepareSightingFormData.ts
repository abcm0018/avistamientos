import { PrepareSightingFormDataResult } from '@/types/prepareSightingFormData';
import type { SightingSubmission } from '@/types/sightingApi';
import { File } from 'expo-file-system';

export function prepareSightingFormData(
    submission: SightingSubmission
): PrepareSightingFormDataResult {
    try {
        // ImagePicker proporciona "file" en web.
        // En Android e iOS utilizamos el archivo de la URI.
        const photoFile =
            submission.photo.file ??
            new File(submission.photo.uri);

        if (
            !Number.isFinite(photoFile.size) ||
            photoFile.size <= 0
        ) {
            return {
                ok: false,
                message:
                    'No podemos leer la fotografía o está vacía. Conservamos el borrador. Vuelve a la revisión y cambia la fotografía.',
            };
        }

        const mimeType = photoFile.type.trim().toLowerCase();

        if (!mimeType) {
            return {
                ok: false,
                message:
                    'No podemos identificar el formato de la fotografía. Conservamos el borrador. Vuelve a la revisión y elige una fotografía JPEG o PNG.',
            };
        }

        if (
            mimeType !== 'image/jpeg' &&
            mimeType !== 'image/png'
        ) {
            return {
                ok: false,
                message:
                    'Este formato de fotografía no está admitido. Utiliza JPEG o PNG. No hemos enviado el avistamiento y conservamos el borrador. Puedes cambiar la fotografía desde la revisión.',
            };
        }

        const formData = new FormData();

        formData.append('photo', photoFile);
        formData.append(
            'metadata',
            JSON.stringify(submission.metadata)
        );

        return {
            ok: true,
            formData,
        };
    } catch {
        return {
            ok: false,
            message:
                'No hemos podido preparar la fotografía para enviarla. Conservamos el borrador.',
        };
    }
}