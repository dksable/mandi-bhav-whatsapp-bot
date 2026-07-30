import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { commodityMatcherService } from '../src/modules/smart-search/services/commodity-matcher.service.js';
import { smartSearchExtractionService } from '../src/modules/smart-search/services/smart-search-extraction.service.js';
import type { SmartSearchMatch } from '../src/modules/smart-search/types/smart-search.types.js';

const toDto = (match: SmartSearchMatch | null) =>
  match === null
    ? null
    : {
        input: match.matchedInput,
        canonical: match.entity.canonicalName,
        governmentApiValue: match.entity.governmentApiValue,
        matchType: match.matchType,
        score: match.score,
      };

const runOnce = (query: string): void => {
  const commodity = commodityMatcherService.matchCommodity(query);
  const extracted = smartSearchExtractionService.extract(query);

  console.info(
    JSON.stringify(
      {
        status: commodity.status,
        commodity: toDto(commodity.selected),
        candidates: commodity.candidates.map(toDto),
        extracted: {
          commodity: toDto(extracted.commodity),
          market: toDto(extracted.market),
          district: toDto(extracted.district),
          city: toDto(extracted.city),
          state: toDto(extracted.state),
        },
      },
      null,
      2,
    ),
  );
};

const query = process.argv.slice(2).join(' ').trim();

if (query.length > 0) {
  runOnce(query);
} else {
  const readline = createInterface({ input, output });
  console.info('Smart search session. Type "exit" to quit.');

  for (;;) {
    const answer = (await readline.question('> ')).trim();

    if (answer === 'exit' || answer === 'quit') {
      readline.close();
      break;
    }

    if (answer.length > 0) {
      runOnce(answer);
    }
  }
}
