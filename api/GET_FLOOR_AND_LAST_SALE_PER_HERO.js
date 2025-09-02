import axios from 'axios';

const url = 'https://api.fantasy.top/v1/graphql';
const generateHeaders = (bearer) => ({
  'accept': '*/*',
  'accept-language': 'en,it-IT;q=0.9,it;q=0.8,en-US;q=0.7,de;q=0.6,pt;q=0.5',
  'authorization': `Bearer ${bearer}`,
  'content-type': 'application/json',
  'origin': 'https://www.fantasy.top',
  'priority': 'u=1, i',
  'referer': 'https://www.fantasy.top/',
  'sec-ch-ua': '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
  'sec-ch-ua-mobile': '?0',
  'sec-ch-ua-platform': 'Windows',
  'sec-fetch-dest': 'empty',
  'sec-fetch-mode': 'cors',
  'sec-fetch-site': 'same-site',
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
});

const getData = (hero, rarity) => ({
  query: 'query GET_FLOOR_AND_LAST_SALE_PER_HERO($hero_rarity_index: String!) {\n  unique_sell_orders_by_pk: unique_sell_orders_by_pk(\n    hero_rarity_index: $hero_rarity_index\n  ) {\n    sell_order_id\n    hero_id\n    lowest_price\n  }\n}',
  variables: {
    hero_rarity_index: `${hero}_${rarity}`
  },
  operationName: 'GET_FLOOR_AND_LAST_SALE_PER_HERO'
});

export const getFloorAndLastSalePerHero = async (hero, rarity, bearer) => {
  try {
    const data = getData(hero, rarity);
    const response = await axios.post(url, data, { headers: generateHeaders(bearer) });

    if (response.data?.errors) {
      console.error('getFloorAndLastSalePerHero failed', JSON.stringify(response.data.errors));
      return null;
    }

    return response.data?.data?.unique_sell_orders_by_pk;
  }
  catch (e) {
    console.error('getFloorAndLastSalePerHero failed');
  }
  return null;
}

export default {
  getFloorAndLastSalePerHero
};