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
  "Referrer-Policy": "strict-origin-when-cross-origin",
});

export const getBidOrdersByRarity = async (hero, rarity, bearer, attempt = apiCallRetry) => {
  try {
    logger.debug({ hero, rarity, attempt }, 'Fetching bid orders');

    const headers = generateHeaders(bearer);

    const res = await fetch(`https://www.fantasy.top/api/bids/get-bid-orders?hero_id=${hero}&rarity=${rarity}&include_orderbook=true&include_personal_bids=true`, {
      "headers": headers,
      "body": null,
      "method": "GET"
    });

    const response = await res.json();

    if (response?.errors) {
      logger.error({
        hero,
        rarity,
        errors: response.errors
      }, 'API returned errors for bid orders');
      return [];
    }

    const orders = response?.orderbook_bids || [];
    logger.debug({
      hero,
      rarity,
      ordersCount: orders.length
    }, 'Successfully fetched bid orders');

    return orders;
  } catch (e) {
    logger.error({
      error: e.message,
      hero,
      rarity,
      attempt,
      attemptsLeft: attempt - 1
    }, 'Failed to fetch bid orders');

    if (attempt > 0) {
      logger.info({
        hero,
        rarity,
        retryAttempt: apiCallRetry - attempt + 1,
        totalRetries: apiCallRetry
      }, 'Retrying bid orders request');
      return await getBidOrdersByRarity(hero, rarity, bearer, attempt - 1);
    }
  }
  return [];
};

export default {
  getBidOrdersByRarity
}