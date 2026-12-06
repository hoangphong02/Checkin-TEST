import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { validateYupSchema } from 'formik';
import { configureStore } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query';

const require = createRequire(import.meta.url);
const plain = (value) => JSON.parse(JSON.stringify(value));

// LOGIC: Run the delivered TypeScript with Node's test runner, without a new framework.
function load(path, bindings = {}, globals = {}) {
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
    ...globals,
    exports,
    require: (name) => bindings[name] ?? require(name),
  });
  return exports;
}

const constants = load('src/constants/ai.constants.ts');
const {
  getAiWebsiteEmbedSnippet,
  getAiWebsiteChatboxValues,
  getAiWebsitePreviewDocument,
} = load(
  'src/helpers/aiHelpers.ts',
  {
    '@/constants': constants,
    '@/config': { env: { API_BASE_URL: 'https://api.example.invalid/v1' } },
  },
  { URL },
);
const { widgetValidationSchema } = load(
  'src/components/ai/tabs/channels/widgetValidation.ts',
  { '@/constants': constants },
);
const website = {
  object: 'AiChatWebsite',
  id: 6,
  ai_chat_id: 12,
  domain: 'one.example',
  code: 'AI_TEST_WEBSITE_6',
  is_active: true,
  chatbox: null,
};
const sdkUrl = 'https://cdnjs.satek.vn/chat-widget/cdn/widget.iife.js?v=test';

// LOGIC: Cấu trúc và chatbox từ response BE được báo lỗi; chỉ thay domain/code nhận diện.
const reportedWebsiteResponse = {
  data: [
    {
      object: 'AiChatWebsite',
      id: 6,
      code: 'AI_TEST_WEBSITE_6',
      domain: 'one.example',
      chatbox: {
        brandColor: '#2563EB',
        secondaryColor: '#8B5CF6',
        position: 'bottom_left',
        assistantName: 'Trợ lý AI',
        avatarUrl: null,
        welcomeMessage:
          'Xin chào! 👋 Tôi là trợ lý AI thông minh. Rất vui được hỗ trợ bạn. Bạn cần tư vấn về thông tin gì hôm nay?',
        subtitle: 'Sẵn sàng hỗ trợ bạn 24/7',
        inputPlaceholder: 'Nhập tin nhắn...',
        autoOpenAfter5s: false,
        bottom: 20,
        left: 20,
        right: 20,
        zIndex: 999,
        tooltipText: 'Bạn có cần mình hỗ trợ gì không?',
        tooltipDelaySeconds: 10,
        suggestions: [],
        persistSession: true,
        zalo: null,
        messenger: null,
      },
      is_active: true,
      created_at: '2026-10-31T03:35:46.000000Z',
      updated_at: '2026-11-07T08:13:01.000000Z',
    },
    {
      object: 'AiChatWebsite',
      id: 7,
      code: 'AI_TEST_WEBSITE_7',
      domain: 'two.example',
      chatbox: null,
      is_active: true,
      created_at: '2026-11-05T07:30:46.000000Z',
      updated_at: '2026-11-05T07:30:46.000000Z',
    },
  ],
  meta: { include: [], custom: [] },
};

test('reported BE response with null URL fields loads form values and generates the matching SDK config', async () => {
  const original = structuredClone(reportedWebsiteResponse);
  const saved = reportedWebsiteResponse.data[0];
  const values = getAiWebsiteChatboxValues(saved.chatbox);
  assert.deepEqual(plain(values), {
    ...saved.chatbox,
    avatarUrl: '',
    zalo: '',
    messenger: '',
  });
  await validateYupSchema(values, widgetValidationSchema);
  assert.deepEqual(plain(getAiWebsiteChatboxValues(values)), plain(values));

  const snippet = runSnippet(saved, true);
  assert.deepEqual(snippet.calls[0], {
    widgetId: 'satek-website-6',
    code: saved.code,
    apiUrl: 'https://api.example.invalid/v1',
    role: 'user',
    title: saved.chatbox.assistantName,
    primaryColor: saved.chatbox.brandColor,
    secondaryColor: saved.chatbox.secondaryColor,
    position: 'bottom-left',
    botAvatar: '',
    greeting: saved.chatbox.welcomeMessage,
    subtitle: saved.chatbox.subtitle,
    placeholder: saved.chatbox.inputPlaceholder,
    autoOpenDelay: 0,
    bottom: 20,
    left: 20,
    zIndex: 999,
    tooltipText: saved.chatbox.tooltipText,
    tooltipDelay: 10000,
    suggestions: [],
    persistSession: true,
    zalo: '',
    messenger: '',
  });
  assert.ok(
    getAiWebsitePreviewDocument(snippet.code, 'Loading', 'Failed').includes(
      snippet.code,
    ),
  );
  const unconfigured = reportedWebsiteResponse.data[1];
  assert.deepEqual(
    plain(getAiWebsiteChatboxValues(unconfigured.chatbox)),
    plain(constants.DEFAULT_AI_WIDGET_VALUES),
  );
  assert.equal(
    runSnippet(unconfigured, true).calls[0].widgetId,
    'satek-website-7',
  );
  assert.deepEqual(reportedWebsiteResponse, original);
});

test('cleared optional text remains empty after BE returns null, without restoring nonempty defaults', async () => {
  const saved = reportedWebsiteResponse.data[0].chatbox;
  const fields = [
    'avatarUrl',
    'zalo',
    'messenger',
    'subtitle',
    'inputPlaceholder',
    'tooltipText',
  ];
  const fromApi = {
    ...saved,
    ...Object.fromEntries(fields.map((field) => [field, null])),
    bottom: 0,
    left: 0,
    tooltipDelaySeconds: 0,
    persistSession: false,
  };
  const values = getAiWebsiteChatboxValues(fromApi);
  fields.forEach((field) =>
    assert.equal(values[field], '', `${field} must remain cleared`),
  );
  assert.equal(values.bottom, 0);
  assert.equal(values.left, 0);
  assert.equal(values.tooltipDelaySeconds, 0);
  assert.equal(values.persistSession, false);
  await validateYupSchema(values, widgetValidationSchema);
  const sdk = runSnippet(
    { ...reportedWebsiteResponse.data[0], chatbox: fromApi },
    true,
  ).calls[0];
  assert.equal(sdk.subtitle, '');
  assert.equal(sdk.placeholder, '');
  assert.equal(sdk.tooltipText, '');
  assert.equal(sdk.tooltipDelay, 0);
  assert.equal(sdk.persistSession, false);
  assert.deepEqual(
    runSnippet({ ...reportedWebsiteResponse.data[0], chatbox: values }, true)
      .calls[0],
    sdk,
    'PATCH empty strings and GET null strings must compare as the same configuration',
  );
});

test('editor renders the reported response using the actual form, embed and preview components', () => {
  class HTMLScriptElement {
    src = sdkUrl;
  }
  const script = new HTMLScriptElement();
  const globals = {
    document: { getElementById: () => script },
    HTMLScriptElement,
  };
  const { useDebounce } = load('src/hooks/useDebounce.ts');
  const hooks = {
    useDebounce,
    useTranslation: () => ({
      trans: (key, params = {}) =>
        Object.entries(params).reduce(
          (value, [name, replacement]) =>
            value.replaceAll(`{{${name}}}`, String(replacement)),
          key,
        ),
    }),
  };
  const bindings = {
    '@/constants': {
      ...constants,
      CHAT_WIDGET_CONFIG: { SCRIPT_ID: 'test-sdk' },
      ROUTE: { AI_DETAIL: (id) => `/ai/${id}` },
    },
    '@/hooks': hooks,
    '@/helpers': {
      getAiWebsiteChatboxValues,
      getAiWebsiteEmbedSnippet,
      getAiWebsitePreviewDocument,
    },
    '@/utils': {
      cn: (...classes) => classes.filter(Boolean).join(' '),
      copyToClipboard: async () => true,
    },
    '@/components/common': { DialogWrapper: () => null },
  };
  const tabs = {
    ...load(
      'src/components/ai/tabs/channels/ChatboxConfigForm.tsx',
      bindings,
      globals,
    ),
    ...load(
      'src/components/ai/tabs/channels/LiveBrowserPreview.tsx',
      bindings,
      globals,
    ),
    ...load(
      'src/components/ai/tabs/channels/WebsiteEmbedCode.tsx',
      bindings,
      globals,
    ),
    widgetValidationSchema,
  };
  const { WebsiteChatboxPage } = load(
    'src/components/ai/pages/WebsiteChatboxPage.tsx',
    {
      ...bindings,
      '../tabs': tabs,
      '@tanstack/react-router': {
        Link: ({ children }) => createElement('a', null, children),
      },
      '@/store/api': {
        useGetAiChatWebsitesQuery: (id) => {
          assert.equal(id, '1');
          return {
            currentData: reportedWebsiteResponse,
            isLoading: false,
            isFetching: false,
            isError: false,
          };
        },
        useUpdateAiChatWebsiteMutation: () => [
          () => {
            throw new Error('Rendering must not save configuration');
          },
        ],
      },
    },
    globals,
  );
  const original = structuredClone(reportedWebsiteResponse);
  for (const item of reportedWebsiteResponse.data) {
    const markup = renderToStaticMarkup(
      createElement(WebsiteChatboxPage, {
        aiId: '1',
        websiteId: String(item.id),
      }),
    );
    for (const field of ['avatarUrl', 'zalo', 'messenger']) {
      assert.match(
        markup,
        new RegExp(`<input\\b[^>]*id="${field}"[^>]*value=""`),
      );
    }
    assert.match(
      markup,
      item.chatbox ? /Saved configuration\./ : /Unsaved configuration\./,
    );
    const { code } = getAiWebsiteEmbedSnippet(item, sdkUrl);
    const previewDocument = getAiWebsitePreviewDocument(
      code,
      'Loading the real CDN widget...',
      'The CDN widget could not load. Check the connection and reload the preview.',
    );
    const srcDoc = renderToStaticMarkup(
      createElement('iframe', { srcDoc: previewDocument }),
    ).match(/srcDoc="([^"]*)"/i)[1];
    assert.ok(
      markup.includes(`srcDoc="${srcDoc}"`),
      'Rendered preview must use the same SDK code as the BE configuration',
    );
    assert.match(markup, /sandbox="allow-scripts allow-popups"/);
    assert.doesNotMatch(markup, /allow-same-origin/);
    assert.doesNotMatch(markup, /scale\(/);
    assert.match(markup, /lg:sticky lg:top-20/);
    if (item.chatbox)
      assert.match(markup, /<option value="bottom_left" selected=""/);
  }
  assert.deepEqual(reportedWebsiteResponse, original);
});

test('authenticated layout clips overflow without creating a sticky-breaking scroll container', () => {
  const source = readFileSync(
    new URL(
      '../src/components/layout/AuthenticatedLayout.tsx',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(source, /overflow-x-clip/);
  assert.doesNotMatch(source, /overflow-x-hidden/);
});

test('website embed renders compact actions in the table and full script by default', () => {
  class HTMLScriptElement {
    src = sdkUrl;
  }
  const script = new HTMLScriptElement();
  const { WebsiteEmbedCode } = load(
    'src/components/ai/tabs/channels/WebsiteEmbedCode.tsx',
    {
      '@/constants': { CHAT_WIDGET_CONFIG: { SCRIPT_ID: 'test-sdk' } },
      '@/helpers': { getAiWebsiteEmbedSnippet },
      '@/hooks': {
        useTranslation: () => ({
          trans: (key, params = {}) =>
            Object.entries(params).reduce(
              (value, [name, replacement]) =>
                value.replaceAll(`{{${name}}}`, String(replacement)),
              key,
            ),
        }),
      },
      '@/components/common': { DialogWrapper: () => null },
      '@/utils': {
        cn: (...classes) => classes.filter(Boolean).join(' '),
        copyToClipboard: async () => true,
      },
    },
    { document: { getElementById: () => script }, HTMLScriptElement },
  );
  const compact = renderToStaticMarkup(
    createElement(WebsiteEmbedCode, { website, compact: true }),
  );
  assert.match(compact, /View code/);
  assert.match(compact, /Copy code/);
  assert.match(compact, /aria-haspopup="dialog"/);
  assert.match(compact, /View embed script for one.example/);
  assert.doesNotMatch(compact, /<pre|AI_TEST_WEBSITE_6/);

  const full = renderToStaticMarkup(
    createElement(WebsiteEmbedCode, { website }),
  );
  assert.match(full, /<pre/);
  assert.match(full, /&lt;script&gt;/);
  assert.match(full, /AI_TEST_WEBSITE_6/);
  assert.doesNotMatch(full, /View code/);
  for (const saved of reportedWebsiteResponse.data) {
    const markup = renderToStaticMarkup(
      createElement(WebsiteEmbedCode, { website: saved, compact: true }),
    );
    assert.match(markup, /View code/);
    assert.match(markup, /Copy code/);
  }

  const unavailable = renderToStaticMarkup(
    createElement(WebsiteEmbedCode, {
      website: { ...website, code: '' },
      compact: true,
    }),
  );
  assert.match(unavailable, /Embed script is unavailable/);
  assert.doesNotMatch(unavailable, /<button/);
});

function runSnippet(item, alreadyLoaded = false) {
  const calls = [];
  const scripts = [];
  const api = { init: (config) => calls.push(plain(config)) };
  const context = {
    window: alreadyLoaded ? { AIChatWidget: api } : {},
    document: {
      readyState: 'complete',
      createElement: (tag) => {
        assert.equal(tag, 'script');
        return {};
      },
      head: { appendChild: (script) => scripts.push(script) },
    },
  };
  const { code } = getAiWebsiteEmbedSnippet(item, sdkUrl);
  const match = code.match(/^<script>\n([\s\S]*)\n<\/script>$/);
  assert.ok(match, 'The complete snippet must have one outer script wrapper');
  const javascript = match[1];
  assert.doesNotMatch(javascript, /<\/?script\b/i);
  vm.runInNewContext(javascript, context);
  return { api, calls, scripts, context, code, javascript };
}

test('embed wraps the JS init in one script tag and waits for SDK onload even after DOMContentLoaded', () => {
  const result = runSnippet(website);
  assert.equal(result.code.match(/<script>/g).length, 1);
  assert.equal(result.code.match(/<\/script>/g).length, 1);
  assert.doesNotMatch(result.javascript, /data-widget-id|DOMContentLoaded/);
  assert.equal(result.scripts.length, 1);
  assert.equal(result.scripts[0].src, sdkUrl.split('?')[0]);
  assert.equal(result.scripts[0].async, true);
  assert.equal(result.calls.length, 0);
  result.context.window.AIChatWidget = result.api;
  result.scripts[0].onload();
  assert.equal(result.calls.length, 1);
  assert.equal(result.calls[0].widgetId, 'satek-website-6');
  assert.equal(result.calls[0].code, website.code);
  assert.equal(result.calls[0].role, 'user');
  assert.equal(result.calls[0].position, 'bottom-right');
  assert.equal(result.calls[0].title, 'Trợ lý AI');
  assert.equal(result.calls[0].autoOpenDelay, 0);
});

test('already-loaded SDK initializes immediately without another download or global const collisions', () => {
  const result = runSnippet(website, true);
  assert.equal(result.scripts.length, 0);
  assert.equal(result.calls.length, 1);
  vm.runInNewContext(result.javascript, result.context);
  assert.equal(result.calls.length, 2);
});

test('saved fields use the actual CDN config contract, including position and delay units', () => {
  const result = runSnippet(
    {
      ...website,
      chatbox: {
        ...constants.DEFAULT_AI_WIDGET_VALUES,
        brandColor: '#2563EB',
        position: 'bottom_left',
        assistantName: 'Website One',
        avatarUrl: 'https://one.example/avatar.png',
        welcomeMessage: 'Welcome to one',
        subtitle: '',
        inputPlaceholder: 'Ask one',
        autoOpenAfter5s: true,
        secondaryColor: '#112233',
        bottom: 31,
        left: 23,
        right: 47,
        zIndex: 1200,
        tooltipText: 'Need help?',
        tooltipDelaySeconds: 1,
        suggestions: ['Pricing', 'Support'],
        persistSession: false,
        zalo: 'https://zalo.me/example',
        messenger: 'https://m.me/example',
      },
    },
    true,
  );
  assert.deepEqual(result.calls[0], {
    widgetId: 'satek-website-6',
    code: website.code,
    apiUrl: 'https://api.example.invalid/v1',
    role: 'user',
    title: 'Website One',
    primaryColor: '#2563EB',
    secondaryColor: '#112233',
    position: 'bottom-left',
    botAvatar: 'https://one.example/avatar.png',
    greeting: 'Welcome to one',
    subtitle: '',
    placeholder: 'Ask one',
    autoOpenDelay: 5000,
    bottom: 31,
    left: 23,
    zIndex: 1200,
    tooltipText: 'Need help?',
    tooltipDelay: 1000,
    suggestions: ['Pricing', 'Support'],
    persistSession: false,
    zalo: 'https://zalo.me/example',
    messenger: 'https://m.me/example',
  });
  const disabled = runSnippet(
    {
      ...website,
      chatbox: {
        ...constants.DEFAULT_AI_WIDGET_VALUES,
        autoOpenAfter5s: false,
      },
    },
    true,
  );
  assert.equal(disabled.calls[0].autoOpenDelay, 0);
  assert.equal(disabled.calls[0].position, 'bottom-right');
});

test('website strings stay data, not executable JS or closing script tags', () => {
  const codeValue = `quote"'\\\n</script><script>window.compromised=true</script>\u2028\u2029`;
  const result = runSnippet({ ...website, code: codeValue }, true);
  assert.equal(result.calls[0].code, codeValue);
  assert.equal(result.context.window.compromised, undefined);
  assert.doesNotMatch(result.javascript, /<\/script>/i);
  assert.equal(result.code.match(/<\/script>/g).length, 1);
  assert.equal('authToken' in result.calls[0], false);
  assert.equal('chatId' in result.calls[0], false);
});

test('widget schema validates defaults, required fields, bounds and enum values', async () => {
  const defaults = plain(constants.DEFAULT_AI_WIDGET_VALUES);
  assert.equal(await widgetValidationSchema.isValid(defaults), true);
  assert.equal(
    await widgetValidationSchema.isValid({
      ...defaults,
      tooltipDelaySeconds: 2147483,
      zIndex: 2147483647,
      bottom: 0,
      left: 0,
      right: 0,
    }),
    true,
  );
  const prepared = await validateYupSchema(defaults, widgetValidationSchema);
  assert.equal(prepared.avatarUrl, '');
  assert.equal(prepared.zalo, '');
  assert.equal(prepared.messenger, '');
  await validateYupSchema(
    {
      ...defaults,
      subtitle: '',
      inputPlaceholder: '',
      tooltipText: '',
      suggestions: [''],
    },
    widgetValidationSchema,
  );
  for (const invalid of [
    { assistantName: '   ' },
    { assistantName: 'a'.repeat(51) },
    { welcomeMessage: ' ' },
    { welcomeMessage: 'a'.repeat(501) },
    { brandColor: '#nothex' },
    { position: 'bottom-left' },
    { secondaryColor: 'red' },
    { avatarUrl: 'javascript:alert(1)' },
    { zalo: 'ftp://example.test/file' },
    { messenger: 'not a url' },
    { bottom: -1 },
    { right: 0.5 },
    { left: '' },
    { tooltipDelaySeconds: 2147484 },
    { zIndex: 2147483648 },
  ]) {
    assert.equal(
      await widgetValidationSchema.isValid({ ...defaults, ...invalid }),
      false,
    );
  }
});

test('all real settings affect the snippet and unsupported controls cannot leak from saved JSON', () => {
  const defaults = plain(constants.DEFAULT_AI_WIDGET_VALUES);
  const cleaned = getAiWebsiteChatboxValues({
    ...defaults,
    widgetIcon: 'sparkles',
    showOnDesktop: false,
    showOnMobile: false,
    authToken: 'never-export',
    assistantName: '  Custom assistant  ',
    suggestions: ['  Pricing  ', ' ', 'Support'],
  });
  assert.equal(cleaned.assistantName, 'Custom assistant');
  assert.deepEqual(plain(cleaned.suggestions), ['Pricing', 'Support']);
  for (const key of [
    'widgetIcon',
    'showOnDesktop',
    'showOnMobile',
    'authToken',
  ]) {
    assert.equal(key in cleaned, false);
  }
  assert.equal(Object.keys(cleaned).length, 19);
  const original = runSnippet({ ...website, chatbox: defaults }, true).code;
  const changes = {
    brandColor: '#123456',
    secondaryColor: '#654321',
    position: 'bottom_left',
    assistantName: 'Another assistant',
    avatarUrl: 'https://example.test/avatar.png',
    welcomeMessage: 'Hello',
    subtitle: 'New subtitle',
    inputPlaceholder: 'Ask here',
    autoOpenAfter5s: true,
    bottom: 33,
    right: 44,
    zIndex: 1234,
    tooltipText: 'Help?',
    tooltipDelaySeconds: 2,
    suggestions: ['Contact us'],
    persistSession: false,
    zalo: 'https://zalo.me/example',
    messenger: 'https://m.me/example',
  };
  for (const [field, value] of Object.entries(changes)) {
    assert.notEqual(
      runSnippet({ ...website, chatbox: { ...defaults, [field]: value } }, true)
        .code,
      original,
      field,
    );
  }
  const left = runSnippet(
    { ...website, chatbox: { ...defaults, position: 'bottom_left', left: 9 } },
    true,
  ).calls[0];
  assert.equal(left.left, 9);
  assert.equal('right' in left, false);
  const right = runSnippet(
    { ...website, chatbox: { ...defaults, right: 11 } },
    true,
  ).calls[0];
  assert.equal(right.right, 11);
  assert.equal('left' in right, false);
  assert.equal(
    runSnippet(
      { ...website, chatbox: { ...defaults, tooltipDelaySeconds: 0 } },
      true,
    ).calls[0].tooltipDelay,
    0,
  );
});

test('real preview embeds exactly the generated snippet and escapes its status text', () => {
  const { code } = runSnippet(website, true);
  const document = getAiWebsitePreviewDocument(
    code,
    '</script><img onerror=alert(1)>',
    'Failed to load SDK',
  );
  assert.ok(document.includes(code));
  assert.match(document, /MutationObserver/);
  assert.match(document, /addEventListener\('error'/);
  assert.doesNotMatch(document, /<img onerror/);
  assert.doesNotMatch(document, /class="ai-window"|satek.vn\/san-pham|An Nam/);
});

test('real RTK Query saves only one website, invalidates/refetches, survives a fresh store and preserves errors', async () => {
  const websites = [
    structuredClone(website),
    {
      ...structuredClone(website),
      id: 7,
      code: 'AI_TEST_WEBSITE_7',
      domain: 'two.example',
    },
  ];
  const untouched = structuredClone(websites[1]);
  const requests = [];
  let failSave = false;
  const baseApi = createApi({
    reducerPath: 'api',
    tagTypes: ['AiService'],
    baseQuery: fetchBaseQuery({
      baseUrl: 'https://api.example.invalid/v1/',
      fetchFn: async (request) => {
        const url = new URL(request.url);
        const body =
          request.method === 'GET' ? undefined : await request.json();
        requests.push({ path: url.pathname, method: request.method, body });
        if (request.method === 'GET') {
          assert.equal(url.pathname, '/v1/ai-chats/12/websites');
          assert.equal(url.searchParams.get('limit'), '0');
          return Response.json({ data: websites });
        }
        if (request.method === 'POST') {
          assert.equal(url.pathname, '/v1/ai-chats/websites');
          assert.equal(typeof body.chatbox, 'object');
          const created = {
            ...website,
            ...body,
            id: 8,
            code: 'NEW_WEBSITE_TEST',
          };
          websites.push(created);
          return Response.json({ data: created });
        }
        assert.equal(request.method, 'PATCH');
        assert.equal(url.pathname, '/v1/ai-chats/websites/6');
        if (failSave)
          return Response.json(
            { message: 'Cannot save chatbox' },
            { status: 422 },
          );
        Object.assign(websites[0], body);
        return Response.json({ data: websites[0] });
      },
    }),
    endpoints: () => ({}),
  });
  const { aiApi } = load('src/store/api/aiApi.ts', {
    './baseApi': { baseApi },
    '@/constants': { DEFAULT_LIMIT: 20 },
    '@/mocks': new Proxy({}, { get: () => [] }),
    '@/utils': {},
  });
  const newStore = () =>
    configureStore({
      reducer: { api: aiApi.reducer },
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(aiApi.middleware),
    });
  const store = newStore();
  const subscription = store.dispatch(
    aiApi.endpoints.getAiChatWebsites.initiate('12'),
  );
  let freshStore;
  try {
    await subscription.unwrap();
    const config = {
      ...plain(constants.DEFAULT_AI_WIDGET_VALUES),
      assistantName: 'Saved website one',
      persistSession: false,
      autoOpenAfter5s: false,
      subtitle: '',
    };
    await store
      .dispatch(
        aiApi.endpoints.updateAiChatWebsite.initiate({
          id: 6,
          aiChatId: '12',
          chatbox: config,
        }),
      )
      .unwrap();
    await Promise.all(store.dispatch(aiApi.util.getRunningQueriesThunk()));
    const saved = aiApi.endpoints.getAiChatWebsites.select('12')(
      store.getState(),
    ).data.data;
    assert.deepEqual(saved[0].chatbox, config);
    assert.deepEqual(saved[1], untouched);
    assert.equal(websites[0].is_active, true);
    assert.deepEqual(requests.find((item) => item.method === 'PATCH').body, {
      chatbox: config,
    });
    assert.equal(requests.filter((item) => item.method === 'GET').length, 2);

    freshStore = newStore();
    const fresh = await freshStore
      .dispatch(aiApi.endpoints.getAiChatWebsites.initiate('12'))
      .unwrap();
    assert.deepEqual(fresh.data[0].chatbox, config);
    assert.deepEqual(fresh.data[1], untouched);

    await store
      .dispatch(
        aiApi.endpoints.updateAiChatWebsite.initiate({
          id: 6,
          aiChatId: '12',
          is_active: false,
        }),
      )
      .unwrap();
    assert.deepEqual(
      requests.filter((item) => item.method === 'PATCH').at(-1).body,
      { is_active: false },
    );
    assert.deepEqual(websites[0].chatbox, config);

    failSave = true;
    await assert.rejects(
      store
        .dispatch(
          aiApi.endpoints.updateAiChatWebsite.initiate({
            id: 6,
            aiChatId: '12',
            chatbox: { ...config, assistantName: 'Rejected' },
          }),
        )
        .unwrap(),
      (error) => error.status === 422,
    );
    assert.deepEqual(websites[0].chatbox, config);
    assert.deepEqual(websites[1], untouched);
    failSave = false;
    await store
      .dispatch(
        aiApi.endpoints.updateAiChatWebsite.initiate({
          id: 6,
          aiChatId: '12',
          chatbox: null,
        }),
      )
      .unwrap();
    assert.deepEqual(
      requests.filter((item) => item.method === 'PATCH').at(-1).body,
      { chatbox: null },
    );
    assert.equal(websites[0].is_active, false);
    assert.equal(websites[0].chatbox, null);
    const createBody = {
      ai_chat_id: 12,
      domain: 'new.example',
      is_active: true,
      chatbox: config,
    };
    await store
      .dispatch(aiApi.endpoints.addAiChatWebsite.initiate(createBody))
      .unwrap();
    await Promise.all(store.dispatch(aiApi.util.getRunningQueriesThunk()));
    assert.deepEqual(
      requests.find((item) => item.method === 'POST').body,
      createBody,
    );
    assert.deepEqual(websites[2].chatbox, config);
    assert.deepEqual(websites[1], untouched);
  } finally {
    subscription.unsubscribe();
    store.dispatch(aiApi.util.resetApiState());
    freshStore?.dispatch(aiApi.util.resetApiState());
  }
});
