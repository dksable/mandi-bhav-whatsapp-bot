# Message Parser Test Cases

These cases document expected deterministic parser behavior. Confidence may vary
as dictionaries are expanded.

| #   | Input                                 | Language | Intent      | Commodity | Location  | Missing Fields         |
| --- | ------------------------------------- | -------- | ----------- | --------- | --------- | ---------------------- |
| 1   | Indore mandi me gehu ka bhav          | HINGLISH | MANDI_PRICE | Wheat     | Indore    | none                   |
| 2   | इंदौर मंडी में गेहूं का भाव           | HINDI    | MANDI_PRICE | Wheat     | Indore    | none                   |
| 3   | Wheat price in Indore mandi           | ENGLISH  | MANDI_PRICE | Wheat     | Indore    | none                   |
| 4   | Gehu ka bhav                          | HINGLISH | MANDI_PRICE | Wheat     | null      | LOCATION               |
| 5   | Indore mandi ka bhav                  | HINGLISH | MANDI_PRICE | null      | Indore    | COMMODITY              |
| 6   | Aaj ka bhav                           | HINGLISH | MANDI_PRICE | null      | null      | COMMODITY, LOCATION    |
| 7   | Aaj ka pyaz bhav Nashik               | HINGLISH | MANDI_PRICE | Onion     | Nashik    | none                   |
| 8   | Soyabean price in Ujjain mandi        | ENGLISH  | MANDI_PRICE | Soybean   | Ujjain    | none                   |
| 9   | जयपुर मंडी में सरसों का भाव           | HINDI    | MANDI_PRICE | Mustard   | Jaipur    | none                   |
| 10  | What is the onion price in Lasalgaon? | ENGLISH  | MANDI_PRICE | Onion     | Lasalgaon | none                   |
| 11  | GEHU KA BHAV!!!                       | HINGLISH | MANDI_PRICE | Wheat     | null      | LOCATION               |
| 12  | गेहूं का भाव??                        | HINDI    | MANDI_PRICE | Wheat     | null      | LOCATION               |
| 13  | Wheat price in Indore                 | ENGLISH  | MANDI_PRICE | Wheat     | Indore    | none                   |
| 14  | indore me gehu ka bhav                | HINGLISH | MANDI_PRICE | Wheat     | Indore    | none                   |
| 15  | इंदौर में गेहूं का भाव                | HINDI    | MANDI_PRICE | Wheat     | Indore    | none                   |
| 16  | Lasalgaon market onion price          | ENGLISH  | MANDI_PRICE | Onion     | Lasalgaon | none                   |
| 17  | जयपुर मंडी सरसों भाव                  | HINDI    | MANDI_PRICE | Mustard   | Jaipur    | none                   |
| 18  | सीहोर मंडी गेहूं भाव                  | HINDI    | MANDI_PRICE | Wheat     | सीहोर     | none, requires mapping |
| 19  | Namaste                               | HINGLISH | GREETING    | null      | null      | none                   |
| 20  | नमस्ते                                | HINDI    | GREETING    | null      | null      | none                   |
| 21  | Hello                                 | ENGLISH  | GREETING    | null      | null      | none                   |
| 22  | help                                  | ENGLISH  | HELP        | null      | null      | none                   |
| 23  | madad                                 | HINGLISH | HELP        | null      | null      | none                   |
| 24  | मदद                                   | HINDI    | HELP        | null      | null      | none                   |
| 25  | Kal barish hogi kya?                  | HINGLISH | UNKNOWN     | null      | null      | none                   |
| 26  | Weather in Indore                     | ENGLISH  | UNKNOWN     | null      | Indore    | none                   |
| 27  | hello gehu ka bhav batao              | HINGLISH | MANDI_PRICE | Wheat     | null      | LOCATION               |
| 28  | Pune mandi aloo rate                  | HINGLISH | MANDI_PRICE | Potato    | Pune      | none                   |
| 29  | पुणे मंडी आलू रेट                     | HINDI    | MANDI_PRICE | Potato    | Pune      | none                   |
| 30  | Tomato rate in Delhi market           | ENGLISH  | MANDI_PRICE | Tomato    | Delhi     | none                   |
| 31  | Azadpur mandi tamatar bhav            | HINGLISH | MANDI_PRICE | Tomato    | Azadpur   | none                   |
| 32  | Mumbai me rice price                  | ENGLISH  | MANDI_PRICE | Rice      | Mumbai    | none                   |
| 33  | Bhopal mandi dhan ka bhav             | HINGLISH | MANDI_PRICE | Paddy     | Bhopal    | none                   |
| 34  | Lucknow chana rate                    | HINGLISH | MANDI_PRICE | Gram      | Lucknow   | none                   |
| 35  | Kanpur mandi bajra bhav               | HINGLISH | MANDI_PRICE | Bajra     | Kanpur    | none                   |
| 36  | Nagpur cotton market price            | ENGLISH  | MANDI_PRICE | Cotton    | Nagpur    | none                   |
| 37  | Ahmedabad mandi groundnut rate        | ENGLISH  | MANDI_PRICE | Groundnut | Ahmedabad | none                   |
| 38  | Surat mandi lahsun bhav               | HINGLISH | MANDI_PRICE | Garlic    | Surat     | none                   |
| 39  | Nashik adrak rate                     | HINGLISH | MANDI_PRICE | Ginger    | Nashik    | none                   |
| 40  | Indore mirchi bhav                    | HINGLISH | MANDI_PRICE | Chilli    | Indore    | none                   |
| 41  | Jaipur haldi price                    | ENGLISH  | MANDI_PRICE | Turmeric  | Jaipur    | none                   |
| 42  | gehuu ka bhav indore                  | HINGLISH | MANDI_PRICE | Wheat     | Indore    | none                   |
| 43  | soyabin price ujjain                  | ENGLISH  | MANDI_PRICE | Soybean   | Ujjain    | none                   |
| 44  | pyaaj bhav nashik                     | HINGLISH | MANDI_PRICE | Onion     | Nashik    | none                   |
| 45  | tomatto rate delhi                    | ENGLISH  | MANDI_PRICE | Tomato    | Delhi     | none                   |
| 46  | abc ka bhav                           | HINGLISH | MANDI_PRICE | null      | null      | COMMODITY, LOCATION    |
| 47  | wheatform price indore                | ENGLISH  | MANDI_PRICE | null      | Indore    | COMMODITY              |
| 48  | mandi bhav batao                      | HINGLISH | MANDI_PRICE | null      | null      | COMMODITY, LOCATION    |
| 49  | इंदौर mandi me wheat ka भाव           | HINGLISH | MANDI_PRICE | Wheat     | Indore    | none                   |
| 50  | how to use                            | ENGLISH  | HELP        | null      | null      | none                   |
| 51  | दिल्ली मंडी मक्का भाव                 | HINDI    | MANDI_PRICE | Maize     | Delhi     | none                   |
| 52  | chawal price in mumbai market         | ENGLISH  | MANDI_PRICE | Rice      | Mumbai    | none                   |
