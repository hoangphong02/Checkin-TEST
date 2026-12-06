import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import {
  getAiWebsiteEmbedSnippet,
  getAiWebsitePreviewSnippet,
} from '@/helpers';

test('public embed uses one external script with only the website code', () => {
  const { code } = getAiWebsiteEmbedSnippet(
    { code: 'WEBSITE_CODE' },
    'https://cdn.example.com/widget.iife.js?v=123',
  );

  assert.equal(
    code,
    '<script async src="https://cdn.example.com/widget.iife.js" data-code="WEBSITE_CODE"></script>',
  );
});

test('embed attributes escape HTML and preserve non-version URL parameters', () => {
  const { code } = getAiWebsiteEmbedSnippet(
    { code: '"><script>alert("test")</script>&' },
    'https://cdn.example.com/widget.iife.js?v=123&channel=web&lang=en',
  );

  assert.equal(
    code,
    '<script async src="https://cdn.example.com/widget.iife.js?channel=web&amp;lang=en" data-code="&quot;&gt;&lt;script&gt;alert(&quot;test&quot;)&lt;/script&gt;&amp;"></script>',
  );
});

test('preview still initializes the SDK with unsaved local settings', () => {
  const { code } = getAiWebsitePreviewSnippet(
    {
      id: 8,
      code: 'WEBSITE_CODE',
      chatbox: { assistantName: 'Unsaved assistant', brandColor: '#123456' },
    },
    'https://cdn.example.com/widget.iife.js',
  );
  const configs: Record<string, unknown>[] = [];

  runInNewContext(code.slice('<script>'.length, -'</script>'.length), {
    window: {
      AIChatWidget: {
        init: (config: Record<string, unknown>) => configs.push(config),
      },
    },
  });

  assert.equal(configs.length, 1);
  assert.equal(configs[0].title, 'Unsaved assistant');
  assert.equal(configs[0].primaryColor, '#123456');
  assert.equal(configs[0].code, 'WEBSITE_CODE');
});
