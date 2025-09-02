import conf from '../conf.json' assert { type: 'json' };
import logger from '../logger.js';

const apiCallRetry = conf?.apiCallRetry || 3;

const generateHeaders = (bearer) => ({
  "accept": "*/*",
  "accept-language": "en,it-IT;q=0.9,it;q=0.8,en-US;q=0.7,de;q=0.6,pt;q=0.5",
  "authorization": "Bearer null",
  "content-type": "application/json",
  "priority": "u=1, i",
  "sec-ch-ua": "\"Chromium\";v=\"124\", \"Google Chrome\";v=\"124\", \"Not-A.Brand\";v=\"99\"",
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": "\"Windows\"",
  "sec-fetch-dest": "empty",
  "sec-fetch-mode": "cors",
  "sec-fetch-site": "same-origin",
  "cookie": conf?.cookie,
  "Referer": `https://www.fantasy.top/marketplace`,
  "Referrer-Policy": "strict-origin-when-cross-origin"
});

export const getSellOrdersByHeroRarityIndex = async (heroId, bearer, attempt = apiCallRetry) => {
  try {
    logger.debug({ heroId, attempt }, 'Fetching sell orders');

    const headers = generateHeaders(bearer);

    const res = await fetch("https://www.fantasy.top/api/query-router", {
      "headers": headers,
      "body": `{\"queryName\":\"GET_SELL_ORDERS_BY_HERO_RARITY_INDEX\",\"variables\":{\"hero_rarity_index\":\"${heroId}\"}}`,
      "method": "POST"
    });

    const response = await res.json();

    if (response?.data?.data?.errors) {
      logger.error({
        heroId,
        errors: response.data.data.errors
      }, 'API returned errors for sell orders');
      return [];
    }

    const sellOrders = response.data?.data?.sell_orders;
    const now = Math.floor(Date.now() / 1000);
    const filteredSellOrders = sellOrders.filter(v =>
      parseInt(v?.expiration_time) > now
    );

    const expiredCount = sellOrders.length - filteredSellOrders.length;
    if (expiredCount > 0) {
      logger.debug({
        heroId,
        expiredOrders: expiredCount,
        totalOrders: sellOrders.length
      }, 'Filtered expired sell orders');
    }

    logger.debug({
      heroId,
      ordersCount: filteredSellOrders.length
    }, 'Successfully fetched sell orders');

    return filteredSellOrders || [];
  } catch (e) {
    logger.error({
      error: e.message,
      heroId,
      attempt,
      attemptsLeft: attempt - 1
    }, 'Failed to fetch sell orders');

    if (attempt > 0) {
      logger.info({
        heroId,
        retryAttempt: apiCallRetry - attempt + 1,
        totalRetries: apiCallRetry
      }, 'Retrying sell orders request');
      return await getSellOrdersByHeroRarityIndex(heroId, bearer, attempt - 1);
    }
  }
  return [];
};

export default {
  getSellOrdersByHeroRarityIndex,
};