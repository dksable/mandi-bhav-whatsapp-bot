import { MessageLanguage } from '../types/message.types.js';
const monthNames = {
    [MessageLanguage.HINDI]: [
        'जनवरी',
        'फ़रवरी',
        'मार्च',
        'अप्रैल',
        'मई',
        'जून',
        'जुलाई',
        'अगस्त',
        'सितंबर',
        'अक्टूबर',
        'नवंबर',
        'दिसंबर',
    ],
    [MessageLanguage.HINGLISH]: [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
    ],
    [MessageLanguage.ENGLISH]: [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
    ],
    [MessageLanguage.UNKNOWN]: [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
    ],
};
export const parseSourceDate = (value) => {
    const trimmed = value.trim();
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (isoMatch) {
        const year = Number(isoMatch[1]);
        const month = Number(isoMatch[2]);
        const day = Number(isoMatch[3]);
        return { year, month, day, timestamp: Date.UTC(year, month - 1, day) };
    }
    const indianMatch = /^(\d{2})[/-](\d{2})[/-](\d{4})$/.exec(trimmed);
    if (indianMatch) {
        const day = Number(indianMatch[1]);
        const month = Number(indianMatch[2]);
        const year = Number(indianMatch[3]);
        return { year, month, day, timestamp: Date.UTC(year, month - 1, day) };
    }
    return null;
};
export const formatSourceDate = (sourceDate, language) => {
    const parsedDate = parseSourceDate(sourceDate);
    if (parsedDate === null) {
        return sourceDate.trim();
    }
    const month = monthNames[language][parsedDate.month - 1] ?? '';
    return `${parsedDate.day} ${month} ${parsedDate.year}`;
};
const getKolkataDateParts = (date) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(date);
    const year = Number(parts.find((part) => part.type === 'year')?.value);
    const month = Number(parts.find((part) => part.type === 'month')?.value);
    const day = Number(parts.find((part) => part.type === 'day')?.value);
    return { year, month, day };
};
export const isSourceDateOlderThanToday = (sourceDate, now = new Date()) => {
    const parsedDate = parseSourceDate(sourceDate);
    if (parsedDate === null) {
        return false;
    }
    const today = getKolkataDateParts(now);
    const todayTimestamp = Date.UTC(today.year, today.month - 1, today.day);
    return parsedDate.timestamp < todayTimestamp;
};
//# sourceMappingURL=date-format.js.map