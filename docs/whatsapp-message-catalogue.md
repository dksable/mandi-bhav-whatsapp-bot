# WhatsApp Message Catalogue

This catalogue documents the Sprint 4 runtime message styles. The TypeScript
template files remain the source of truth.

## Hindi

DATA_FOUND:

```text
🌾 *गेहूं का मंडी भाव*

📍 मंडी: इंदौर
📅 डेटा की तारीख: 28 जुलाई 2026

न्यूनतम भाव: ₹2,350 प्रति क्विंटल
अधिकतम भाव: ₹2,520 प्रति क्विंटल
मॉडल भाव: ₹2,440 प्रति क्विंटल

स्रोत: data.gov.in
```

MULTIPLE_RESULTS: numbered market list with modal price, range, date when
needed, source, optional remaining-count line, and optional latest-data note.

NO_DATA:

```text
इस खोज के लिए मंडी भाव उपलब्ध नहीं मिला।

फसल: गेहूं
मंडी: इंदौर

कृपया मंडी, जिला या फसल का सही नाम लिखें।
उदाहरण: इंदौर मंडी गेहूं का भाव
```

NEEDS_CLARIFICATION:

```text
कृपया फसल का नाम भी लिखें।

उदाहरण:
इंदौर मंडी में गेहूं का भाव
```

GUIDANCE:

```text
नमस्ते 🙏

मंडी भाव जानने के लिए फसल और मंडी का नाम लिखें।

उदाहरण:
इंदौर मंडी में गेहूं का भाव
```

UNSUPPORTED_INTENT:

```text
अभी मैं केवल मंडी भाव बता सकता हूं।

उदाहरण:
इंदौर मंडी में गेहूं का भाव
```

EXTERNAL_SERVICE_ERROR:

```text
मंडी भाव सेवा अभी उपलब्ध नहीं है।

कृपया कुछ देर बाद दोबारा कोशिश करें।
```

INVALID_INPUT:

```text
Invalid message
```

## Hinglish

DATA_FOUND:

```text
🌾 *Gehu ka Mandi Bhav*

📍 Mandi: Indore
📅 Data date: 28 Jul 2026

Minimum: ₹2,350 per quintal
Maximum: ₹2,520 per quintal
Modal: ₹2,440 per quintal

Source: data.gov.in
```

MULTIPLE_RESULTS: numbered mandi list with modal price, range, source, optional
remaining-count line, and optional latest-data note.

NO_DATA:

```text
Is search ke liye mandi bhav nahi mila.

Fasal: Gehu
Mandi: Indore

Mandi, district ya fasal ka exact naam likhein.
Example: Indore mandi gehu ka bhav
```

NEEDS_CLARIFICATION:

```text
Kripya mandi, city ya district ka naam bhi likhein.

Example:
Indore mandi me gehu ka bhav
```

GUIDANCE:

```text
Namaste 🙏

Mandi bhav dekhne ke liye fasal aur mandi ka naam likhein.

Example:
Indore mandi me gehu ka bhav
```

UNSUPPORTED_INTENT:

```text
Abhi main sirf mandi bhav bata sakta hoon.

Example:
Indore mandi me gehu ka bhav
```

EXTERNAL_SERVICE_ERROR:

```text
Mandi bhav service abhi available nahi hai.

Kripya thodi der baad dobara try karein.
```

INVALID_INPUT:

```text
Invalid message
```

## English

DATA_FOUND:

```text
🌾 *Wheat Mandi Price*

📍 Market: Indore
📅 Data date: 28 Jul 2026

Minimum: ₹2,350 per quintal
Maximum: ₹2,520 per quintal
Modal: ₹2,440 per quintal

Source: data.gov.in
```

MULTIPLE_RESULTS: numbered market list with modal price, min-max range, source,
optional remaining-count line, and optional latest-data note.

NO_DATA:

```text
No mandi price data was found for this search.

Commodity: Wheat
Market: Indore

Please enter the exact market, district or commodity name.
Example: Wheat price in Indore mandi
```

NEEDS_CLARIFICATION:

```text
Please provide the market, city or district name.

Example:
Wheat price in Indore mandi
```

GUIDANCE:

```text
Hello 👋

Enter the commodity and market name to check mandi prices.

Example:
Wheat price in Indore mandi
```

UNSUPPORTED_INTENT:

```text
Currently, I can only provide mandi prices.

Example:
Wheat price in Indore mandi
```

EXTERNAL_SERVICE_ERROR:

```text
The mandi price service is currently unavailable.

Please try again later.
```

INVALID_INPUT:

```text
Invalid message
```
