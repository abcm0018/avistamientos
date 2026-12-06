import { PhotoCaptureTime } from "@/types/photoCaptureTime";

function parseUtcOffset(value: unknown) : number | null {
    if(typeof value !== 'string') {
        return null;
    }

    const match = /^([+-])(\d{2}):(\d{2})$/.exec(value.trim());

    if(!match) {
        return null;
    }

    const hours = Number(match[2]);
    const minutes = Number(match[3]);

    if (
        minutes > 59 ||
        hours > 14 ||
        (hours === 14 && minutes !== 0)
    ) {
        return null;
    }

    // No interpretar -00:00 como una confirmación de UTC.
    if (match[1] === '-' && hours === 0 && minutes === 0) {
        return null;
    }

    const totalMinutes = hours * 60 + minutes;

    return match[1] === '-' ? -totalMinutes : totalMinutes;
}


export function extractPhotoCaptureTime(
    exif: unknown
): PhotoCaptureTime {
    if (
        typeof exif !== 'object' ||
        exif === null ||
        Array.isArray(exif)
    ) {
        return { status: 'unknown' };
    }

    const tags = exif as Record<string, unknown>;
    const original = tags.DateTimeOriginal;

    if (typeof original !== 'string') {
        return { status: 'unknown' };
    }

    const match =
        /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(
            original.trim()
        );

    if (!match) {
        return { status: 'unknown' };
    }

    const [
        ,
        yearText,
        monthText,
        dayText,
        hourText,
        minuteText,
        secondText,
    ] = match;

    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const hour = Number(hourText);
    const minute = Number(minuteText);
    const second = Number(secondText);

    if (
        year < 1 ||
        month < 1 ||
        month > 12 ||
        hour > 23 ||
        minute > 59 ||
        second > 59
    ) {
        return { status: 'unknown' };
    }

    const leapYear =
        year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

    const daysPerMonth = [
        31, leapYear ? 29 : 28, 31, 30, 31, 30,
        31, 31, 30, 31, 30, 31,
    ];

    if (day < 1 || day > daysPerMonth[month - 1]) {
        return { status: 'unknown' };
    }

    return {
        status: 'candidate',
        source: 'exif-original',
        localDateTime:
            `${yearText}-${monthText}-${dayText}` +
            `T${hourText}:${minuteText}:${secondText}`,
        utcOffsetMinutes: parseUtcOffset(tags.OffsetTimeOriginal),
    };
}