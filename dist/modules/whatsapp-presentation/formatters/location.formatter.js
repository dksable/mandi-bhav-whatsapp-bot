export const formatMarketHeading = (market, marketSuffix) => {
    const lowerMarket = market.toLocaleLowerCase('en-IN');
    return lowerMarket.includes('mandi') || lowerMarket.includes('market')
        ? market
        : `${market} ${marketSuffix}`;
};
export const formatLocationLine = (price) => {
    const parts = [price.district, price.state]
        .filter((value) => Boolean(value?.trim()))
        .filter((value, index, values) => values.findIndex((candidate) => candidate.toLocaleLowerCase('en-IN') ===
        value.toLocaleLowerCase('en-IN')) === index);
    if (parts.length === 0) {
        return null;
    }
    return parts.join(', ');
};
//# sourceMappingURL=location.formatter.js.map