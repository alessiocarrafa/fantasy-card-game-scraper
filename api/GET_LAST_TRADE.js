import conf from '../conf.json' assert { type: 'json' };
import logger from '../logger.js';

const apiCallRetry = conf?.apiCallRetry || 3;

const generateHeaders = (bearer) => ({
  "accept": "*/*",
  "accept-language": "en,it-IT;q=0.9,it;q=0.8,en-US;q=0.7,de;q=0.6,pt;q=0.5",
  'authorization': `Bearer ${bearer}`,
  "content-type": "application/json",
  "priority": "u=1, i",
  "sec-ch-ua": "\"Chromium\";v=\"124\", \"Google Chrome\";v=\"124\", \"Not-A.Brand\";v=\"99\"",
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": "\"Windows\"",
  "sec-fetch-dest": "empty",
  "sec-fetch-mode": "cors",
  "sec-fetch-site": "same-site",
  "Referer": "https://www.fantasy.top/",
  "Referrer-Policy": "strict-origin-when-cross-origin"
});

export const getLastTrade = async (bearer, attempt = apiCallRetry) => {
  try {
    logger.debug({ attempt }, 'Fetching last trades');

    const headers = generateHeaders(bearer);

    const res = await fetch("https://api.fantasy.top/v1/graphql", {
      "headers": headers,
      "body": "{\"query\":\"query GET_LAST_TRADE {\\n  indexer_trades(\\n    distinct_on: hero_rarity_index\\n    order_by: {hero_rarity_index: asc, timestamp: desc}\\n  ) {\\n    id\\n    hero_rarity_index\\n    price\\n    timestamp\\n  }\\n}\",\"operationName\":\"GET_LAST_TRADE\"}",
      "method": "POST"
    });

    const response = await res.json();

    const trades = response?.data?.indexer_trades || [];
    logger.debug({ tradesCount: trades.length }, 'Successfully fetched last trades');

    return trades;
  } catch (e) {
    logger.error({
      error: e.message,
      attempt,
      attemptsLeft: attempt - 1
    }, 'Failed to fetch last trades');

    if (attempt > 0) {
      logger.info({
        retryAttempt: apiCallRetry - attempt + 1,
        totalRetries: apiCallRetry
      }, 'Retrying last trades request');
      return await getLastTrade(bearer, attempt - 1);
    }
  }
  return [];
}

export default {
  getLastTrade
};