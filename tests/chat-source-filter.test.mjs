import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

// Run with: node --test tests/chat-source-filter.test.mjs
const require = createRequire(import.meta.url);
function load(path, bindings = {}) {
  const source = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require: (name) => bindings[name] ?? require(name),
  });
  return exports;
}
const constants = load('src/constants/config.ts');
const helpers = load(
  'src/chat/features/conversation-list/helpers/conversationList.helpers.ts',
  { '@/constants': constants },
);
const plain = (value) => JSON.parse(JSON.stringify(value));
const website = (id, domain = `site-${id}.example.test`, is_active = true) => ({
  object: 'AiChatWebsite',
  id,
  domain,
  code: `AI-${id}`,
  is_active,
  chatbox: null,
});
const aiChat = (id, websites = []) => ({
  object: 'AiChat',
  id,
  websites: { data: websites },
});

test('sources flatten website relations and keep one row per domain', () => {
  const sources = helpers.getConversationSources([
    { id: 1 },
    aiChat(2, [
      website(4, 'Old.Example.Test'),
      website(5, 'shared.example.test'),
      website(7, 'inactive.example.test', false),
    ]),
    aiChat(3, [
      website('4', 'old.example.test'),
      website(6, 'shared.example.test'),
      website(8, 'inactive.example.test'),
      website(9, ''),
    ]),
    aiChat(4),
  ]);
  assert.deepEqual(
    Array.from(sources, ({ id, domain }) => [id, domain]),
    [
      [4, 'Old.Example.Test'],
      [5, 'shared.example.test'],
      [8, 'inactive.example.test'],
      [9, ''],
    ],
  );
  assert.deepEqual(
    Array.from(
      helpers.filterConversationSources(sources, ' OLD '),
      ({ id }) => id,
    ),
    [4],
  );
  assert.deepEqual(
    Array.from(helpers.filterConversationSources(sources, '5'), ({ id }) => id),
    [5],
  );
  assert.deepEqual(
    Array.from(helpers.filterConversationSources(sources, 'absent')),
    [],
  );
  assert.equal(helpers.filterConversationSources(sources, ''), sources);
  const largeId = '9007199254740993';
  assert.equal(
    helpers.filterConversationSources([website(largeId)], largeId)[0].id,
    largeId,
  );
});

function filterHarness() {
  const slots = [];
  let cursor = 0;
  let tree;
  const state = {
    response: undefined,
    fetching: false,
    error: undefined,
    queries: [],
    changes: [],
    retries: 0,
    filters: {
      search: '',
      bot: 'all',
      website_id: 'all',
      date: '',
      page: 1,
      limit: constants.DEFAULT_LIMIT,
    },
  };
  const { ConversationFilters } = load(
    'src/chat/features/conversation-list/components/ConversationFilters.tsx',
    {
      react: {
        useMemo: (fn) => fn(),
        useState: (initial) => {
          const index = cursor++;
          if (!(index in slots)) slots[index] = initial;
          return [
            slots[index],
            (value) => {
              slots[index] =
                typeof value === 'function' ? value(slots[index]) : value;
            },
          ];
        },
      },
      '@/components/common': Object.fromEntries(
        [
          'Calendar',
          'DropdownMenu',
          'DropdownMenuContent',
          'DropdownMenuItem',
          'DropdownMenuTrigger',
          'Popover',
          'PopoverContent',
          'PopoverTrigger',
        ].map((name) => [name, name]),
      ),
      '@/constants': constants,
      '@/hooks': {
        useTranslation: () => ({
          trans: (key, params) =>
            params ? key.replace('{{id}}', params.id) : key,
        }),
      },
      '@/store/api': {
        useGetAiChatsQuery: (args, options) => {
          state.queries.push({ args: plain(args), ...options });
          return {
            data: state.response,
            isFetching: state.fetching,
            error: state.error,
            refetch: () => {
              state.retries++;
            },
          };
        },
      },
      '@/utils': { cn: (...values) => values.filter(Boolean).join(' ') },
      '../helpers': helpers,
    },
  );
  const nodes = (node) =>
    !node || typeof node !== 'object'
      ? []
      : Array.isArray(node)
        ? node.flatMap(nodes)
        : [node, ...nodes(node.props?.children)];
  const text = (node) =>
    node == null || typeof node === 'boolean'
      ? ''
      : typeof node !== 'object'
        ? String(node)
        : Array.isArray(node)
          ? node.map(text).join('')
          : text(node.props?.children);
  const render = () => {
    cursor = 0;
    tree = ConversationFilters({
      filters: state.filters,
      conversations: [],
      onChange: (change) => {
        state.changes.push(change);
        state.filters = { ...state.filters, ...change };
      },
    });
    return tree;
  };
  const sourcePopover = () =>
    nodes(tree).filter((node) => node.type === 'Popover')[1].props;
  const button = (label) =>
    nodes(tree).find(
      (node) =>
        node.type === 'button' &&
        !node.props['aria-label'] &&
        text(node) === label,
    )?.props;
  render();
  return {
    state,
    render,
    button,
    open: () => {
      sourcePopover().onOpenChange(true);
      render();
    },
    close: () => {
      sourcePopover().onOpenChange(false);
      render();
    },
    search: (value) => {
      nodes(tree)
        .find((node) => node.type === 'input')
        .props.onChange({ target: { value } });
      render();
    },
    text: () => text(tree),
    websiteLabel: () =>
      text(
        nodes(tree).find((node) => node.props?.['aria-label'] === 'Website'),
      ),
  };
}

test('source lookup is lazy, fetches every website once, and filters domains locally', () => {
  const filter = filterHarness();
  assert.ok(filter.state.queries.every(({ skip }) => skip));
  filter.open();
  assert.deepEqual(filter.state.queries.at(-1).args, {
    limit: 0,
    include: 'websites',
  });
  assert.equal(filter.state.queries.at(-1).skip, false);
  filter.state.response = {
    data: [
      aiChat(1, [
        website(1, 'vitrassau.info.vn'),
        website(2, 'other.example.test'),
      ]),
      aiChat(2, [website(3, 'Vitrassau.info.vn')]),
    ],
  };
  filter.render();
  assert.ok(filter.button('vitrassau.info.vn'));
  assert.equal(filter.button('Vitrassau.info.vn'), undefined);
  filter.search('vitra');
  assert.ok(filter.button('vitrassau.info.vn'));
  assert.equal(filter.button('other.example.test'), undefined);
  filter.button('vitrassau.info.vn').onClick();
  filter.render();
  assert.equal(filter.state.changes.at(-1).website_id, 1);
  assert.equal(filter.websiteLabel(), 'vitrassau.info.vn');
  filter.state.fetching = true;
  filter.state.response = { data: [] };
  filter.open();
  filter.render();
  assert.equal(filter.websiteLabel(), 'vitrassau.info.vn');
  assert.equal(filter.text().includes('No sources found'), false);
  filter.state.fetching = false;
  filter.render();
  assert.equal(filter.text().includes('No sources found'), true);
  filter.close();
  assert.equal(filter.state.queries.at(-1).skip, true);
});

test('source lookup keeps loaded websites on error and retries the same request', () => {
  const filter = filterHarness();
  filter.open();
  filter.state.response = { data: [aiChat(1, [website(1)])] };
  filter.render();
  filter.state.error = { status: 500 };
  filter.render();
  assert.ok(filter.button('site-1.example.test'));
  filter.button('Retry').onClick();
  assert.equal(filter.state.retries, 1);
  filter.state.error = undefined;
  filter.search('not-found');
  assert.equal(filter.text().includes('No sources found'), true);
  filter.button('All sources').onClick();
  assert.equal(filter.state.changes.at(-1).website_id, 'all');
});

test('selected website IDs filter conversations on the server without coercion or changing other filters', () => {
  const params = helpers.getConversationQueryParams({
    search: '',
    bot: 'disabled',
    website_id: '42',
    date: '2026-11-12',
    page: 1,
    limit: constants.DEFAULT_LIMIT,
  });
  assert.equal(params.website_id, '42');
  assert.equal(params.bot, false);
  assert.equal(params.include, 'website');
  assert.equal(params.limit, constants.DEFAULT_LIMIT);
  assert.equal(params.searchDate, '2026-11-12,2026-11-12|updated_at');
});
