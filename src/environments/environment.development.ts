const appTitle = 'Advantage Plus';
const appLogoSrc = '';
const baseUrl = 'http://localhost:4200';
const baseAppUrl = 'http://advplus/';
const apiUrl = baseAppUrl + 'api/crm';
const redirectUrl = baseAppUrl + 'redirect?link=';

export const environment = {
  appTitle,
  appLogoSrc,
  apiUrl,
  baseUrl,
  redirectUrl,
  cdnUrl: '',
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
