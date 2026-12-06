import { select } from '@inquirer/prompts';

import { req } from './lib/tsg-req';
import { upsertBook } from './lib/upsert-book';
import { SEARCH_PATH } from './lib/utils';

const searchStr = process.argv[2];
if (!searchStr) {
  console.error('Please provide a search string.');
  process.exit(1);
}

const dom = await req(SEARCH_PATH.replace('%s', encodeURIComponent(searchStr)));

const ul = dom.getElementById('search-results-ul');
const items = ul?.querySelectorAll('li.book-list-item:has(a[href^="/book"])') as HTMLAnchorElement[] | undefined;
if (!items?.length) {
  console.error('No search results found for the provided search string.');
  process.exit(1);
}

let href: string | undefined;
if (items.length > 1) {
  const response = await select({
    message: 'Multiple search results found. Please select the correct one:',
    choices: items.map((item) => ({
      name: `${item.querySelector('h1')!.textContent?.trim()}`,
      value: item.querySelector('a[href^="/book"]')!.getAttribute('href')!,
    })),
  });
  href = response;
} else {
  href = items.at(0)!.querySelector('a[href^="/book"]')!.getAttribute('href')!;
}

if (!/\/books\//.test(href ?? '')) {
  console.error('Failed to extract book URL from search results.');
  console.debug({ items, href });
  process.exit(1);
}

await upsertBook(href);
