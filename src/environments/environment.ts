const appTitle = 'Advantage Plus';
const appLogoSrc = '';
const baseUrl = 'http://advplus.com';
const baseAppUrl = 'http://advplus.com/';
const apiUrl = baseAppUrl + 'api/crm';
const redirectUrl = baseAppUrl + 'redirect?link=';

export const environment = {
  appTitle,
  appLogoSrc,
  baseUrl,
  baseAppUrl,
  apiUrl,
  redirectUrl,
  cdnUrl: 'https://cdn.example.com',
  seo: {
    index: {
      robots: true,
      title: '',
      description: '',
      og: {
        title: '',
        description: '',
        image: {
          path: '',
          width: '',
          height: '',
        },
      },
      twitter_card: '',
    },
    posts: {
      robots: true,
      title: '',
      description: '',
      og: {
        title: '',
        description: '',
        image: {
          path: '',
          width: '',
          height: '',
        },
      },
      twitter_card: '',
    },
    categories: {
      '': '',
    },
    schools: {
      '': '',
    },
    sales: {
      '': '',
    },
    courses: {
      '': '',
    },
    'privacy-policy': {
      '': '',
    },
    'terms-of-use': {
      '': '',
    },
    'about-us': {
      '': '',
    },
  },
};
