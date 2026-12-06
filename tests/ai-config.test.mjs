import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

// Run with: node --test tests/ai-config.test.mjs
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
const constants = load('src/constants/ai.constants.ts');
const { getMissingAiConfigDefaults, buildAiConfigChanges } = load(
  'src/helpers/aiConfigHelpers.ts',
  { '@/constants': constants },
);
const { mapAiChatToServiceItem } = load('src/helpers/aiBackendMappers.ts', {
  '@/constants': constants,
  '@/utils': { formatVnd: String },
});
const { validateBotConfigChanges } = load(
  'src/components/ai/tabs/bot-config/botConfigValidation.ts',
  { '@/constants': constants },
);
const dto = {
  id: 3,
  product_name: 'Test AI',
  product_data: {},
  status: 'active',
  registration_date: '2026-11-01',
  expiration_date: '2027-11-01',
  users: { data: [{ id: 7 }] },
};
const map = (config) => mapAiChatToServiceItem({ ...dto, config }).botConfig;
const plain = (value) => JSON.parse(JSON.stringify(value));

test('null config is not an object; empty config has no fabricated settings', () => {
  assert.equal(map(null), null);
  const empty = map({});
  assert.ok(empty);
  assert.ok(Object.values(empty).every((value) => value === undefined));
  assert.deepEqual(plain(buildAiConfigChanges(empty, empty)), {});
});

test('every missing or null setting stays unset; saved values stay exact', () => {
  const config = {
    role: '',
    dialogue_tone: '',
    creative: 0,
    response_style: ' Custom STYLE ',
    response_length: 3,
    prompt_instructions: '',
    use_knowledge: false,
    use_qa: false,
    fallback_behavior: 'custom-fallback',
  };
  const mapped = map(config);
  assert.equal(mapped.role, '');
  assert.equal(mapped.pronoun, '');
  assert.equal(mapped.temperature, 0);
  assert.equal(mapped.tone, ' Custom STYLE ');
  assert.equal(mapped.responseLength, '3');
  assert.equal(mapped.useKnowledge, false);
  assert.equal(mapped.useQa, false);
  assert.equal(mapped.fallbackAction, 'custom-fallback');
  assert.deepEqual(plain(getMissingAiConfigDefaults(config)), {});
  const fieldMap = {
    role: 'role',
    dialogue_tone: 'pronoun',
    creative: 'temperature',
    response_style: 'tone',
    response_length: 'responseLength',
    prompt_instructions: 'businessGuidance',
    use_knowledge: 'useKnowledge',
    use_qa: 'useQa',
    fallback_behavior: 'fallbackAction',
  };
  for (const [key, uiKey] of Object.entries(fieldMap)) {
    for (const missing of [undefined, null]) {
      const partial = { ...config, [key]: missing };
      assert.equal(map(partial)[uiKey], missing, key);
      assert.deepEqual(Object.keys(getMissingAiConfigDefaults(partial)), [key]);
    }
  }
  assert.equal(map({ creative: 73.25 }).temperature, 0.7325);
  assert.equal(map({ creative: 125 }).temperature, 1.25);
  assert.equal(map({ response_length: 0 }).responseLength, '0');
  assert.equal(map({ response_length: 11.5 }).responseLength, '11.5');
});

test('default creation payload matches the proposal and never includes collections', () => {
  assert.deepEqual(plain(getMissingAiConfigDefaults(null)), {
    role: 'Chuyên viên tư vấn sản phẩm & giải pháp',
    dialogue_tone: 'Tôi/ Bạn (Trang Trọng, tiêu chuẩn)',
    creative: 70,
    response_style: 'professional',
    response_length: 4,
    prompt_instructions: '',
    use_knowledge: true,
    use_qa: true,
    fallback_behavior: 'info',
  });
});

test('supplementing preserves files, Q&A, users, zero, false and saved empty strings', () => {
  const config = {
    files: [{ name: 'Existing', url: 'https://example.test/doc.txt' }],
    qas: [{ question: 'Existing?', answer: 'Yes' }],
    role: '',
    creative: 0,
    use_knowledge: false,
    response_length: 0,
  };
  const before = structuredClone(config);
  const defaults = getMissingAiConfigDefaults(config);
  for (const key of [
    'role',
    'creative',
    'use_knowledge',
    'response_length',
    'files',
    'qas',
    'users',
  ]) {
    assert.equal(Object.hasOwn(defaults, key), false, key);
  }
  const merged = { ...config, ...defaults };
  assert.deepEqual(config, before);
  assert.deepEqual(merged.files, before.files);
  assert.deepEqual(merged.qas, before.qas);
  assert.equal(merged.role, '');
  assert.equal(merged.creative, 0);
  assert.equal(merged.use_knowledge, false);
  assert.equal(
    mapAiChatToServiceItem({ ...dto, config }).resourceQuotas.staff.used,
    1,
  );
});

test('partial form validates only edited fields and sends only those fields', () => {
  const initial = map({ files: [], qas: [] });
  const values = { ...initial, role: 'New consultant' };
  assert.deepEqual(plain(validateBotConfigChanges(values, initial)), {});
  assert.deepEqual(plain(buildAiConfigChanges(values, initial)), {
    role: 'New consultant',
  });
  assert.ok(
    validateBotConfigChanges({ ...initial, temperature: 2 }, initial)
      .temperature,
  );
  assert.ok(
    validateBotConfigChanges(
      { ...initial, useQa: undefined },
      { ...initial, useQa: true },
    ).useQa,
  );
  assert.deepEqual(
    plain(
      buildAiConfigChanges(
        {
          ...initial,
          useKnowledge: false,
          temperature: 0,
          responseLength: '3',
          businessGuidance: '',
        },
        initial,
      ),
    ),
    {
      use_knowledge: false,
      creative: 0,
      response_length: 3,
      prompt_instructions: '',
    },
  );
  const saved = map({
    role: '',
    creative: 128,
    response_length: 11.5,
    fallback_behavior: 'unknown',
  });
  assert.deepEqual(plain(validateBotConfigChanges(saved, saved)), {});
  assert.deepEqual(
    plain(buildAiConfigChanges({ ...saved, useQa: false }, saved)),
    { use_qa: false },
  );
  assert.equal(buildAiConfigChanges({ temperature: 0.29 }, {}).creative, 29);
  assert.equal(
    buildAiConfigChanges({ temperature: 0.7325 }, {}).creative,
    73,
  );
  assert.equal(
    buildAiConfigChanges({ temperature: 0.76808905380334 }, {}).creative,
    77,
  );
  assert.equal(buildAiConfigChanges({ temperature: 1e-7 }, {}).creative, 0);
  assert.equal(buildAiConfigChanges({ temperature: 1 }, {}).creative, 100);
});

test('creativity slider keeps saved values until dragged, then snaps to hundredths', () => {
  const { RoleStyleCard } = load(
    'src/components/ai/tabs/bot-config/RoleStyleCard.tsx',
    {
      react: { useMemo: (fn) => fn() },
      '@/components/common': { Select: 'Select' },
      '@/constants': constants,
      '@/hooks': {
        useTranslation: () => ({
          trans: (key, params) =>
            params ? key.replace('{{temp}}', params.temp) : key,
        }),
      },
      '@/utils': { cn: (...values) => values.filter(Boolean).join(' ') },
    },
  );
  const nodes = (node) =>
    !node || typeof node !== 'object'
      ? []
      : Array.isArray(node)
        ? node.flatMap(nodes)
        : [node, ...nodes(node.props?.children)];

  for (const temperature of [
    0,
    0.7,
    0.7325,
    0.12345678901234567,
    1e-7,
    1,
    undefined,
    null,
    -0.25,
    1.25,
  ]) {
    const values = { temperature };
    const initial = { ...values };
    const calls = [];
    const tree = nodes(
      RoleStyleCard({
        formik: {
          values,
          touched: {},
          errors: {},
          getFieldProps: () => ({}),
          setFieldTouched: (...args) => calls.push(['touched', ...args]),
          setFieldValue: (field, value, validate) => {
            calls.push(['value', field, value, validate]);
            values[field] = value;
          },
        },
      }),
    );
    const input = tree.find((node) => node.props?.id === 'temperature').props;
    const label = tree.find((node) => node.props?.htmlFor === 'temperature');
    const inRange = temperature != null && temperature >= 0 && temperature <= 1;
    assert.equal(input.type, inRange ? 'range' : 'number');
    assert.equal(input.min, '0');
    assert.equal(input.max, '1');
    assert.equal(input.step, '0.01');
    assert.equal(input.value, temperature ?? '');
    assert.equal(
      label.props.children,
      `Creativity (Temperature: ${temperature == null ? 'Not set' : String(temperature)})`,
    );
    assert.equal(
      tree.filter((node) => node.props?.style?.width !== undefined).length,
      inRange ? 1 : 0,
    );
    assert.deepEqual(calls, []);
    assert.deepEqual(plain(buildAiConfigChanges(values, initial)), {});

    input.onChange({ target: { value: '0.8', valueAsNumber: 0.8 } });
    assert.deepEqual(calls, [
      ['touched', 'temperature', true, false],
      ['value', 'temperature', 0.8, true],
    ]);
    assert.deepEqual(plain(validateBotConfigChanges(values, initial)), {});
    assert.deepEqual(plain(buildAiConfigChanges(values, initial)), {
      creative: 80,
    });
    input.onChange({
      target: { value: '0.76808905380334', valueAsNumber: 0.76808905380334 },
    });
    assert.equal(values.temperature, 0.77);
    assert.equal(buildAiConfigChanges(values, initial).creative, 77);
  }
});

test('config mutation invalidates detail and list only after success', () => {
  const { aiApi: endpoints } = load('src/store/api/aiApi.ts', {
    '@/constants': { DEFAULT_LIMIT: 20 },
    '@/utils': {},
    '@/mocks': {
      INITIAL_MOCK_AI_SERVICES: [],
      INITIAL_MOCK_AI_QA_ITEMS: [],
      INITIAL_MOCK_AI_KNOWLEDGE_DOCS: [],
      INITIAL_MOCK_AI_PAYMENTS: [],
      INITIAL_MOCK_AI_SCENARIOS: [],
      INITIAL_MOCK_AI_TOKEN_OPTIMIZATION: {},
    },
    './baseApi': {
      baseApi: {
        injectEndpoints: ({ endpoints }) =>
          endpoints({ query: (value) => value, mutation: (value) => value }),
      },
    },
  });
  assert.deepEqual(
    plain(
      endpoints.updateAiChatConfig.invalidatesTags(null, null, { id: '3' }),
    ),
    [
      { type: 'AiService', id: '3' },
      { type: 'AiService', id: 'LIST' },
    ],
  );
  assert.deepEqual(
    plain(endpoints.updateAiChatConfig.invalidatesTags(null, {}, { id: '3' })),
    [],
  );
  assert.ok(
    endpoints.getAiChatDetail
      .providesTags(null, null, { id: '3' })
      .some((tag) => tag.id === 'LIST'),
  );
  assert.equal(
    endpoints.updateAiChatConfig.query({ id: 3, body: {} }).url,
    'ai-chats/3/config',
  );
});

test('assistant save bar is hidden when clean and only offers a real form submit', () => {
  const { ConfigFloatingBar } = load(
    'src/components/ai/tabs/bot-config/ConfigFloatingBar.tsx',
    {
      '@/components/common': { Button: 'Button' },
      'lucide-react': {
        AlertTriangle: 'AlertTriangle',
        LoaderCircle: 'LoaderCircle',
        Save: 'Save',
      },
      '@/hooks': { useTranslation: () => ({ trans: (key) => key }) },
    },
  );
  assert.equal(
    ConfigFloatingBar({ isDirty: false, isValid: true, isSubmitting: false }),
    null,
  );
  for (const state of [
    { isDirty: true, isValid: true, isSubmitting: false },
    { isDirty: true, isValid: false, isSubmitting: false },
    { isDirty: true, isValid: true, isSubmitting: true },
    { isDirty: false, isValid: true, isSubmitting: true },
  ]) {
    const tree = ConfigFloatingBar(state);
    const button = tree.props.children.find((node) => node.type === 'Button');
    assert.equal(button.props.type, 'submit');
    assert.equal(
      button.props.disabled,
      state.isSubmitting || !state.isValid || !state.isDirty,
    );
    assert.equal(button.props.onClick, undefined);
    assert.equal(JSON.stringify(tree).includes('Test Assistant'), false);
    assert.ok(tree.props.className.includes('sticky'));
    assert.equal(tree.props.className.includes('fixed'), false);
    assert.equal(
      tree.props.children[0].props.children[1].props.children,
      state.isSubmitting
        ? 'Saving...'
        : state.isValid
          ? 'You have unsaved changes'
          : 'Fix invalid values before saving.',
    );
  }
});

// LOGIC: Run actual form handlers with controlled Formik state and API promises, never live writes.
function assistantHarness(
  config = { role: 'Original', creative: 73.25, use_knowledge: false },
) {
  const state = {
    service: mapAiChatToServiceItem({ ...dto, config }),
    setupBusy: false,
    loading: false,
    posts: [],
    successes: [],
    failures: [],
    gate: null,
    error: null,
    resets: 0,
  };
  const lock = { current: false };
  let options;
  let formik;
  const helpers = {
    setSubmitting: (value) => {
      formik.isSubmitting = value;
    },
    setFieldError: (field, error) => {
      formik.errors[field] = error;
    },
    resetForm: ({ values }) => {
      state.resets++;
      formik.initialValues = { ...values };
      formik.values = { ...values };
      formik.errors = {};
      formik.isSubmitting = false;
    },
  };
  const { BotConfigTab } = load(
    'src/components/ai/tabs/bot-config/BotConfigTab.tsx',
    {
      react: { useMemo: (fn) => fn(), useRef: () => lock },
      formik: {
        useFormik: (nextOptions) => {
          options = nextOptions;
          formik ??= {
            values: { ...options.initialValues },
            initialValues: { ...options.initialValues },
            errors: {},
            isSubmitting: false,
            get dirty() {
              return (
                JSON.stringify(this.values) !==
                JSON.stringify(this.initialValues)
              );
            },
            get isValid() {
              return Object.keys(this.errors).length === 0;
            },
            handleSubmit: async (event) => {
              event.preventDefault();
              formik.errors = options.validate(formik.values);
              if (!formik.isValid) return;
              formik.isSubmitting = true;
              try {
                await options.onSubmit({ ...formik.values }, helpers);
              } finally {
                formik.isSubmitting = false;
              }
            },
          };
          return formik;
        },
      },
      '@/store/api': {
        useUpdateAiChatConfigMutation: () => [
          (request) => {
            state.posts.push(plain(request));
            state.loading = true;
            return {
              unwrap: async () => {
                try {
                  if (state.gate) await state.gate;
                  if (state.error) throw state.error;
                  return {};
                } finally {
                  state.loading = false;
                }
              },
            };
          },
          { isLoading: state.loading },
        ],
      },
      '@/helpers': { buildAiConfigChanges },
      '@/components/common': { Button: 'Button' },
      '@/hooks': { useTranslation: () => ({ trans: (key) => key }) },
      '@/utils': { getApiErrorMessage: (error) => error.message },
      sonner: {
        toast: {
          success: (message) => state.successes.push(message),
          error: (message) => state.failures.push(message),
        },
      },
      './botConfigValidation': { validateBotConfigChanges },
      './RoleStyleCard': { RoleStyleCard: 'RoleStyleCard' },
      './KnowledgeSourceCard': { KnowledgeSourceCard: 'KnowledgeSourceCard' },
      './ConfigFloatingBar': { ConfigFloatingBar: 'SaveBar' },
    },
  );
  const render = () =>
    BotConfigTab({
      service: state.service,
      isSetupBusy: state.setupBusy,
      onSetupConfig: () => {},
    });
  render();
  return {
    state,
    render,
    get formik() {
      return formik;
    },
    edit: (values) => {
      formik.values = { ...formik.values, ...values };
      formik.errors = options.validate(formik.values);
      return render();
    },
    submit: () => render().props.onSubmit({ preventDefault: () => {} }),
    submitDirect: (values) => options.onSubmit(values, helpers),
  };
}

test('assistant saves changed fields once, then uses the last successful save as baseline', async () => {
  const form = assistantHarness();
  await form.submit();
  assert.equal(form.state.posts.length, 0);
  assert.equal(form.render().props.children[1].props.isDirty, false);
  form.edit({ role: 'Updated' });
  let release;
  form.state.gate = new Promise((resolve) => {
    release = resolve;
  });
  const pending = form.submit();
  assert.deepEqual(form.state.posts, [{ id: '3', body: { role: 'Updated' } }]);
  assert.equal(form.state.resets, 0);
  assert.equal(form.render().props.children[0].props.disabled, true);
  await form.submit();
  assert.equal(form.state.posts.length, 1);
  assert.equal(form.render().props.children[0].props.disabled, true);
  assert.equal(form.render().props.children[1].props.isSubmitting, true);
  release();
  await pending;
  assert.equal(form.state.resets, 1);
  assert.equal(form.formik.dirty, false);
  assert.equal(form.formik.values.temperature, 0.7325);
  assert.equal(form.formik.values.useKnowledge, false);
  assert.equal(form.render().props.children[0].props.disabled, false);
  assert.equal(form.render().props.children[1].props.isDirty, false);
  assert.equal(form.state.successes.length, 1);
  form.edit({ useQa: false });
  await form.submit();
  assert.deepEqual(form.state.posts[1].body, { use_qa: false });
  form.edit({ role: 'Original' });
  await form.submit();
  assert.deepEqual(form.state.posts[2].body, { role: 'Original' });
});

test('assistant retains failed edits, maps API errors and allows a corrected retry', async () => {
  const form = assistantHarness();
  form.edit({ temperature: 0.29 });
  form.state.error = new Error('creative could not be saved');
  await form.submit();
  assert.equal(form.state.resets, 0);
  assert.equal(form.formik.dirty, true);
  assert.equal(form.formik.values.temperature, 0.29);
  assert.equal(form.formik.errors.temperature, 'creative could not be saved');
  assert.equal(form.state.successes.length, 0);
  assert.equal(form.state.failures.length, 1);
  assert.equal(form.render().props.children[0].props.disabled, false);
  form.state.error = null;
  form.edit({ temperature: 0.3 });
  await form.submit();
  assert.deepEqual(
    form.state.posts.map(({ body }) => body),
    [{ creative: 29 }, { creative: 30 }],
  );
  assert.equal(form.formik.dirty, false);
  assert.equal(form.state.successes.length, 1);
});

test('assistant never submits invalid values, null config or changes during setup', async () => {
  const invalid = assistantHarness();
  invalid.edit({ temperature: 2 });
  await invalid.submit();
  assert.equal(invalid.state.posts.length, 0);
  const absent = assistantHarness(null);
  assert.equal(absent.render().type, 'section');
  await absent.submitDirect({ role: 'Should not save' });
  assert.equal(absent.state.posts.length, 0);
  const busy = assistantHarness();
  busy.state.setupBusy = true;
  busy.edit({ role: 'Should not save' });
  await busy.submit();
  assert.equal(busy.state.posts.length, 0);
  assert.equal(busy.render().props.children[0].props.disabled, true);
});

// LOGIC: Exercise the page's actual event handlers without a browser or real API writes.
function pageHarness(config = null) {
  const slots = [];
  let cursor = 0;
  const state = {
    server: { ...dto, config },
    view: { ...dto, config },
    posts: [],
    gets: 0,
    failPost: false,
    failGet: false,
    failAfterPost: false,
    isError: false,
    isLoading: false,
    postGate: null,
  };
  const { AiDetailPage } = load('src/components/ai/pages/AiDetailPage.tsx', {
    react: {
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
      useRef: (initial) => {
        const index = cursor++;
        return (slots[index] ??= { current: initial });
      },
      useMemo: (fn) => fn(),
      useEffect: () => {},
    },
    '@tanstack/react-router': {
      useLocation: () => '',
      useNavigate: () => () => {},
    },
    '@/constants': { ...constants, ROUTE: { CHAT: '/chat' } },
    '@/components/common': { Button: 'Button' },
    'lucide-react': { AlertTriangle: 'AlertTriangle' },
    '../shared': {
      AiDetailHeader: 'Header',
      AiDetailTabs: 'Tabs',
      AiRenewModal: 'Renew',
    },
    '../tabs': Object.fromEntries(
      [
        'BotConfigTab',
        'KnowledgeTab',
        'OverviewTab',
        'ChannelsTab',
        'ScenariosTab',
        'TokensTab',
        'BillingTab',
        'AnalyticsTab',
        'StaffTab',
      ].map((key) => [key, key]),
    ),
    './AiConfigSetupDialog': { AiConfigSetupDialog: 'SetupDialog' },
    '@/helpers': { getMissingAiConfigDefaults, mapAiChatToServiceItem },
    '@/utils': {
      getApiErrorMessage: (error, fallback) => error.message || fallback,
    },
    '@/hooks': { useTranslation: () => ({ trans: (value) => value }) },
    sonner: { toast: { success: () => {}, error: () => {} } },
    '@/store/api': {
      useGetAiChatDetailQuery: () => ({
        currentData: state.view,
        isLoading: state.isLoading,
        isError: state.isError,
        isFetching: false,
        refetch: () => ({
          unwrap: async () => {
            state.gets++;
            if (state.failGet) {
              state.isError = true;
              throw new Error('GET failed');
            }
            state.isError = false;
            state.view = state.server;
            return state.server;
          },
        }),
      }),
      useRenewAiChatMutation: () => [() => {}],
      useUpdateAiChatConfigMutation: () => [
        ({ body }) => ({
          unwrap: async () => {
            state.posts.push(plain(body));
            if (state.postGate) await state.postGate;
            if (state.failPost) throw new Error('POST failed');
            state.server = {
              ...state.server,
              config: { ...state.server.config, ...body },
            };
            if (state.failAfterPost) state.failGet = true;
            return state.server;
          },
        }),
      ],
    },
  });
  const content = AiDetailPage({ aiId: '3' });
  let tree;
  const render = () => {
    cursor = 0;
    tree = content.type(content.props);
    return tree;
  };
  const nodes = (node) =>
    !node || typeof node !== 'object'
      ? []
      : Array.isArray(node)
        ? node.flatMap((child) => nodes(child))
        : [node, ...nodes(node.props?.children)];
  const props = (type) => nodes(tree).find((node) => node.type === type)?.props;
  const button = (text) =>
    nodes(tree).find(
      (node) => node.type === 'Button' && node.props.children === text,
    )?.props;
  const open = () => {
    button(
      config === null
        ? 'Create default configuration'
        : 'Fill missing defaults',
    ).onClick();
    render();
  };
  render();
  return {
    state,
    render,
    props,
    button,
    open,
    text: () => JSON.stringify(tree),
  };
}
const settle = () => new Promise(setImmediate);

test('page open, all tab changes, preview and cancel never POST', () => {
  const page = pageHarness();
  for (const tab of [
    'overview',
    'bot-config',
    'knowledge',
    'channels',
    'billing',
    'staff',
  ]) {
    page.props('Tabs').onTabChange(tab);
    page.render();
    assert.ok(page.text().includes('No AI configuration.'));
  }
  page.open();
  assert.equal(page.props('SetupDialog').preview.mode, 'create');
  page.props('SetupDialog').onClose();
  page.render();
  assert.equal(page.props('SetupDialog').preview, null);
  assert.equal(page.state.gets, 0);
  assert.equal(page.state.posts.length, 0);
});

test('default creation locks double-clicks, waits for GET, and preserves active tab', async () => {
  const page = pageHarness();
  page.props('Tabs').onTabChange('knowledge');
  page.render();
  page.open();
  let release;
  page.state.postGate = new Promise((resolve) => {
    release = resolve;
  });
  const confirm = page.props('SetupDialog').onConfirm;
  confirm();
  confirm();
  await settle();
  page.render();
  assert.equal(page.state.posts.length, 1);
  assert.equal(page.props('SetupDialog').isBusy, true);
  assert.equal(page.state.view.config, null);
  page.props('SetupDialog').onClose();
  page.render();
  assert.ok(page.props('SetupDialog').preview);
  release();
  await settle();
  page.render();
  assert.equal(page.state.gets, 2);
  assert.ok(page.state.view.config);
  assert.equal(page.props('SetupDialog').preview, null);
  assert.equal(page.props('Tabs').activeTab, 'knowledge');
  assert.equal(page.props('KnowledgeTab').config, page.state.view.config);
});

test('POST failure keeps preview and null state, then allows explicit retry', async () => {
  const page = pageHarness();
  page.open();
  page.state.failPost = true;
  page.props('SetupDialog').onConfirm();
  await settle();
  page.render();
  assert.equal(page.props('SetupDialog').error, 'POST failed');
  assert.ok(page.props('SetupDialog').preview);
  assert.equal(page.state.view.config, null);
  page.state.failPost = false;
  page.props('SetupDialog').onConfirm();
  await settle();
  page.render();
  assert.equal(page.state.posts.length, 2);
  assert.ok(page.state.view.config);
});

test('POST success followed by GET failure offers GET-only recovery', async () => {
  const page = pageHarness();
  page.open();
  page.state.failAfterPost = true;
  page.props('SetupDialog').onConfirm();
  await settle();
  page.render();
  assert.equal(page.state.posts.length, 1);
  assert.ok(
    page
      .text()
      .includes('Save request sent, but saved data has not been confirmed'),
  );
  assert.equal(page.props('SetupDialog').preview, null);
  page.button('Reload saved data').onClick();
  await settle();
  page.render();
  assert.equal(page.state.posts.length, 1);
  page.state.failGet = false;
  page.button('Reload saved data').onClick();
  await settle();
  page.render();
  assert.equal(page.state.posts.length, 1);
  assert.ok(page.state.view.config);
  assert.equal(page.button('Reload saved data'), undefined);
});

test('pre-confirmation GET prevents stale creation and stale default overwrites', async () => {
  const page = pageHarness();
  page.open();
  page.state.server = {
    ...dto,
    config: { role: 'Saved elsewhere', creative: 0 },
  };
  page.props('SetupDialog').onConfirm();
  await settle();
  page.render();
  assert.equal(page.state.posts.length, 0);
  assert.equal(page.props('SetupDialog').preview, null);
  assert.equal(page.state.view.config.role, 'Saved elsewhere');

  const existing = {
    role: '',
    use_qa: false,
    files: [{ name: 'Keep', url: 'keep.txt' }],
    qas: [{ question: 'Keep?', answer: 'Keep' }],
  };
  const partial = pageHarness(existing);
  partial.open();
  partial.state.server = {
    ...dto,
    config: { ...existing, creative: 0, dialogue_tone: 'Saved elsewhere' },
  };
  partial.props('SetupDialog').onConfirm();
  await settle();
  partial.render();
  const body = partial.state.posts[0];
  for (const key of [
    'role',
    'use_qa',
    'creative',
    'dialogue_tone',
    'files',
    'qas',
    'users',
  ])
    assert.equal(Object.hasOwn(body, key), false, key);
  assert.deepEqual(partial.state.view.config.files, existing.files);
  assert.deepEqual(partial.state.view.config.qas, existing.qas);
});

test('page loading, API failure and service not found are separate from null config', () => {
  const page = pageHarness();
  page.state.isLoading = true;
  page.state.view = undefined;
  page.render();
  assert.ok(page.text().includes('Loading Chat AI service details...'));
  assert.equal(page.button('Create default configuration'), undefined);
  page.state.isLoading = false;
  page.state.isError = true;
  page.render();
  assert.ok(page.text().includes('Failed to load AI service details'));
  assert.equal(page.button('Create default configuration'), undefined);
  page.state.isError = false;
  page.state.view = null;
  page.render();
  assert.ok(page.text().includes('Chat AI service not found'));
  assert.equal(page.button('Create default configuration'), undefined);
});
