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

export const getHeroInnerCircleByHandle = async (heroId, bearer, attempt = apiCallRetry) => {
  try {
    logger.debug({ heroId, attempt }, 'Fetching hero inner circle');

    const headers = generateHeaders(bearer);
    const res = await fetch("https://api.fantasy.top/v1/graphql", {
      "headers": headers,
      "body": `{\"query\":\"query GET_HERO_INNER_CIRCLE_BY_HANDLE($id: String!) {\\n  heroes: twitter_data_heroes(where: {id: {_eq: $id}}) {\\n    handle\\n    profile_image_url_https\\n    inner_circle {\\n      hero_id\\n      username\\n      circle_layer\\n      profile_url\\n      is_hero\\n      is_player\\n    }\\n  }\\n}\",\"variables\":{\"id\":\"${heroId}\"},\"operationName\":\"GET_HERO_INNER_CIRCLE_BY_HANDLE\"}`,
      "method": "POST"
    });

    const response = await res.json();

    if (response?.data?.errors) {
      logger.error({
        heroId,
        errors: response.data.errors
      }, 'API returned errors for hero inner circle');
      return null;
    }

    const heroData = response?.data?.heroes?.[0];
    logger.debug({
      heroId,
      handle: heroData?.handle,
      hasInnerCircle: !!heroData?.inner_circle?.length
    }, 'Successfully fetched hero inner circle');

    return heroData;
  } catch (e) {
    logger.error({
      error: e.message,
      heroId,
      attempt,
      attemptsLeft: attempt - 1
    }, 'Failed to fetch hero inner circle');

    if (attempt > 0) {
      logger.info({
        heroId,
        retryAttempt: apiCallRetry - attempt + 1,
        totalRetries: apiCallRetry
      }, 'Retrying hero inner circle request');
      return await getHeroInnerCircleByHandle(heroId, bearer, attempt - 1);
    }
  }
  return null;
}

export default {
  getHeroInnerCircleByHandle
};