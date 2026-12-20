const PORT = Number(process.env.PORT) || 3000;

const RESOURCE = 'events';
const RESOURCE_PATH = `/api/${RESOURCE}`;
const FILTER_FIELD = 'city';

const STUDENT = {
  fullName: 'Aidos Kashakbayev',
  group: 'SE-2531',
  idLastDigit: 5,
  variant: 5,
};

module.exports = { PORT, RESOURCE, RESOURCE_PATH, FILTER_FIELD, STUDENT };
