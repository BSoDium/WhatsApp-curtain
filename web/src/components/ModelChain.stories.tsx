import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ModelTestResult, ModelTestStatus } from '@/lib/types';
import type { ModelList } from '@/lib/useInstalledModels';
import type { ModelTestControls } from '@/lib/useModelTest';
import { ModelChain } from './ModelChain';

function offering(names: string[]): ModelList {
  return { models: names.map((name) => ({ name, sizeBytes: null })), error: null, loading: false };
}

function result(model: string, counts: Partial<ModelTestResult> = {}): ModelTestResult {
  return { model, asked: 0, correct: 0, missed: 0, wronglyFlagged: 0, unanswered: 0, medianMs: null, error: null, gaveUp: false, ...counts };
}

function testing(test: ModelTestStatus['test']): ModelTestControls {
  return { status: { messages: 10, test }, error: null, start: () => {}, stop: () => {} };
}

const meta = {
  title: 'Components/ModelChain',
  component: ModelChain,
  args: {
    models: ['gpt-oss-120b', 'qwen3.8-27b', 'auto'],
    list: offering(['auto', 'gemini-3.5-flash-lite', 'gpt-oss-120b', 'qwen3.8-27b']),
    saveFailed: false,
    test: testing(null),
    onChange: () => {},
  },
  decorators: [
    (Story) => (
      <div className="max-w-md rounded-2xl bg-group px-4 py-3.5">
        <Story />
      </div>
    ),
  ],
  render: function Stateful(args) {
    const [models, setModels] = useState(args.models);
    return <ModelChain {...args} models={models} onChange={setModels} />;
  },
} satisfies Meta<typeof ModelChain>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Several: Story = {};

export const One: Story = { args: { models: ['gpt-oss-120b'] } };

export const Empty: Story = { args: { models: [] } };

export const NotListed: Story = { args: { models: ['gpt-oss-120b', 'auto:smart'] } };

export const LongName: Story = { args: { models: ['accounts/some-provider/models/a-very-long-model-name-instruct-2512-preview', 'auto'] } };

export const Testing: Story = {
  args: { test: testing({ running: true, results: [result('gpt-oss-120b', { asked: 10, correct: 10, medianMs: 900 }), result('qwen3.8-27b', { asked: 4, correct: 3, missed: 1, medianMs: 2100 })] }) },
};

export const TestWaiting: Story = { args: { test: testing({ running: true, results: [result('gpt-oss-120b'), result('qwen3.8-27b')] }) } };

export const Tested: Story = {
  args: {
    models: ['gpt-oss-120b', 'qwen3.8-27b', 'gemini-3.5-flash-lite', 'auto'],
    test: testing({
      running: false,
      results: [
        result('gpt-oss-120b', { asked: 10, correct: 10, medianMs: 900 }),
        result('qwen3.8-27b', { asked: 10, correct: 7, missed: 1, wronglyFlagged: 1, unanswered: 1, medianMs: 2100, error: 'The operation was aborted due to timeout' }),
        result('gemini-3.5-flash-lite', { asked: 4, correct: 2, unanswered: 2, medianMs: 1200, gaveUp: true, error: 'LLM provider returned 429: quota exceeded' }),
      ],
    }),
  },
};

export const TestNotStarted: Story = { args: { test: { ...testing(null), error: 'The test did not start. Another model test is still running.' } } };
