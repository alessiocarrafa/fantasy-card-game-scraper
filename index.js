import _ from 'lodash';
import { getBidOrdersByRarity } from './api/GET_BID_ORDERS_BY_RARITY.js';
import { getHeroInnerCircleByHandle } from './api/GET_HERO_INNER_CIRCLE_BY_HANDLE.js';
import { getSellOrdersByHeroRarityIndex } from './api/GET_SELL_ORDERS_BY_HERO_RARITY_INDEX.js';
import { getLastTrade } from './api/GET_LAST_TRADE.js';
import cards from './cards.json' assert { type: 'json' };
import conf from './conf.json' assert { type: 'json' };
import logger from './logger.js';

logger.info({ totalHeroes: cards.length }, 'Application started');

const getFiveCheapestBids = async (hero, rarity, bearer) => {
  try {
    const data = await getBidOrdersByRarity(hero, rarity, bearer);
    const highestBids = data.sort((a, b) => b?.price - a?.price);
    if (highestBids.length > 4) {
      logger.debug({ hero, rarity, bidsCount: highestBids.length }, 'Found bids for hero');
      return highestBids.slice(0, 5);
    }
    logger.debug({ hero, rarity, bidsCount: highestBids.length }, 'Not enough bids found');
    return null;
  } catch (error) {
    logger.error({ error: error.message, hero, rarity }, 'Error getting cheapest bids');
    return null;
  }
};

const getHighestSell = async (hero, rarity, bearer) => {
  const highestBids = await getFiveCheapestBids(hero, rarity, bearer);

  if (!highestBids) {
    logger.debug({ hero, rarity }, 'No bids found for highest sell calculation');
    return 0;
  }

  const price = highestBids[0]?.price / (10 ** 18);
  logger.debug({ hero, rarity, price }, 'Calculated highest sell price');
  return price;
}

const getFiveCheapestBuys = async (hero, rarity, bearer) => {
  try {
    const data = await getSellOrdersByHeroRarityIndex(`${hero}_${rarity}`, bearer);
    if (data.length > 4) {
      logger.debug({ hero, rarity, ordersCount: data.length }, 'Found sell orders for hero');
      return data.sort((a, b) => a?.price - b?.price).slice(0, 5);
    }
    logger.debug({ hero, rarity, ordersCount: data.length }, 'Not enough sell orders found');
    return null;
  } catch (error) {
    logger.error({ error: error.message, hero, rarity }, 'Error getting cheapest buys');
    return null;
  }
};

const getLowestFiveBuy = async (hero, rarity, bearer) => {
  const lowestBuys = await getFiveCheapestBuys(hero, rarity, bearer);

  if (!lowestBuys) {
    logger.debug({ hero, rarity }, 'No buy orders found for lowest buy calculation');
    return 0;
  }

  const buysSum = lowestBuys.reduce((acc, buy) => acc + parseInt(buy?.price), 0);
  const price = buysSum / (10 ** 18);

  logger.debug({ hero, rarity, price, ordersCount: lowestBuys.length }, 'Calculated lowest buy price');
  return price;
};

(async () => {
  logger.info('Starting orderbook analysis...');

  const orderbook = (await getLastTrade(conf?.bearer)).map(trade => ({
    hero: trade.hero_rarity_index.split('_')[0],
    rarity: parseInt(trade.hero_rarity_index.split('_')[1]),
    price: trade.price / (10 ** 18)
  }));

  const uniqueHeroTraded = _.uniqBy(orderbook, 'hero');
  logger.info({ uniqueHeroesTraded: uniqueHeroTraded.length, totalTrades: orderbook.length }, 'Orderbook analysis completed');

  // filter card list to only include heroes that have been traded
  const cardsToScan = cards.filter(card => uniqueHeroTraded.find(trade => trade.hero === card));
  logger.info({ cardsToScan: cardsToScan.length }, 'Starting card scanning process');

  for (const cardIndex in cardsToScan) {
    const hero = cardsToScan[cardIndex];
    const progress = `${parseInt(cardIndex) + 1}/${cardsToScan.length}`;

    logger.debug({ hero, progress }, 'Processing hero');

    for (let rarity = 4; rarity < 5; rarity++) {
      try {

        /*if (orderbook.find(trade => trade.hero === hero && trade.rarity === rarity)) {
          logger.debug({ hero, rarity, progress }, 'Skipping hero - no trade history');
          continue;
        }*/

        const buyValue = await getLowestFiveBuy(hero, rarity, conf?.bearer);

        if (buyValue) {
          const sellValue = await getHighestSell(hero, rarity - 1, conf?.bearer);

          if (buyValue && sellValue && buyValue < sellValue) {
            logger.info({
              hero,
              rarity,
              buyValue,
              sellValue,
              profit: sellValue - buyValue,
              progress
            }, 'Trading opportunity found');

            const innerCycle = await getHeroInnerCircleByHandle(hero, conf?.bearer);
            const marketplaceUrl = `https://www.fantasy.top/marketplace?search=${innerCycle?.handle}`;

            logger.info({
              hero,
              handle: innerCycle?.handle,
              url: marketplaceUrl
            }, 'Visit marketplace for trading opportunity');
          }
          else {
            logger.debug({
              hero,
              rarity,
              buyValue,
              sellValue,
              progress
            }, 'No profitable opportunity');
          }
        }
        else {
          logger.debug({ hero, rarity, progress }, 'No buy opportunity available');
        }
      }
      catch (e) {
        logger.error({ error: e.message, hero, rarity, progress }, 'Error processing hero');
      }

      await new Promise(resolve => setTimeout(resolve, conf?.apiCallInterval));
    }
  }

  logger.info('Analysis completed successfully');

})();