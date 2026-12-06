import type { TLocales } from '@/types';
import common from './common';
import sidebar from './sidebar';
import home from './home';
import account from './account';

const vi: TLocales = {
  default: {
    ...common,
    ...sidebar,
  },
  home: {
    ...home,
  },
  account: {
    ...account,
  },
};

export default vi;
