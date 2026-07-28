const FIELD_KEYS = {
    state: ['state', 'State'],
    district: ['district', 'District'],
    market: ['market', 'Market'],
    commodity: ['commodity', 'Commodity'],
    variety: ['variety', 'Variety'],
    grade: ['grade', 'Grade'],
    arrivalDate: ['arrival_date', 'Arrival_Date', 'Arrival Date'],
    minimumPrice: ['min_price', 'Min_Price', 'Min Price'],
    maximumPrice: ['max_price', 'Max_Price', 'Max Price'],
    modalPrice: ['modal_price', 'Modal_Price', 'Modal Price'],
};
const readString = (record, keys) => {
    for (const key of keys) {
        const value = record[key];
        if (typeof value === 'string') {
            const trimmed = value.trim();
            return trimmed.length > 0 ? trimmed : null;
        }
        if (typeof value === 'number') {
            return String(value);
        }
    }
    return null;
};
const readNullableString = (record, keys) => readString(record, keys);
const readPrice = (record, keys) => {
    const value = readString(record, keys);
    if (value === null) {
        return null;
    }
    const numericValue = Number(value.replaceAll(',', ''));
    return Number.isFinite(numericValue) ? numericValue : null;
};
export const mapDataGovRecordToMandiPrice = (record) => {
    const state = readString(record, FIELD_KEYS.state);
    const district = readString(record, FIELD_KEYS.district);
    const market = readString(record, FIELD_KEYS.market);
    const commodity = readString(record, FIELD_KEYS.commodity);
    const arrivalDate = readString(record, FIELD_KEYS.arrivalDate);
    const minimumPrice = readPrice(record, FIELD_KEYS.minimumPrice);
    const maximumPrice = readPrice(record, FIELD_KEYS.maximumPrice);
    const modalPrice = readPrice(record, FIELD_KEYS.modalPrice);
    if (state === null ||
        district === null ||
        market === null ||
        commodity === null ||
        arrivalDate === null ||
        minimumPrice === null ||
        maximumPrice === null ||
        modalPrice === null) {
        return null;
    }
    return {
        state,
        district,
        market,
        commodity,
        variety: readNullableString(record, FIELD_KEYS.variety),
        grade: readNullableString(record, FIELD_KEYS.grade),
        arrivalDate,
        minimumPrice,
        maximumPrice,
        modalPrice,
        unit: 'INR_PER_QUINTAL',
        source: 'DATA_GOV_IN',
    };
};
//# sourceMappingURL=mandi.mapper.js.map