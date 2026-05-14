import * as SecureStore from 'expo-secure-store';

export interface ProviderConfig {
  id: string;
  name: string;
  baseUrl: string;
  model: string;
}

export const PROVIDERS: ProviderConfig[] = [
  { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1/chat/completions', model: 'deepseek-chat' },
  { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o' },
  { id: 'groq', name: 'Groq', baseUrl: 'https://api.groq.com/openai/v1/chat/completions', model: 'llama-4-scout-17b-16e-instruct' },
  { id: 'gemini', name: 'Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', model: 'gemini-2.5-flash' },
  { id: 'openrouter', name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1/chat/completions', model: 'google/gemini-2.5-flash-001' },
  { id: 'nvidia', name: 'NVIDIA NIM', baseUrl: 'https://integrate.api.nvidia.com/v1/chat/completions', model: 'nvidia/llama-3.1-nemotron-ultra-253b-v1' },
];

export type ProviderId = typeof PROVIDERS[number]['id'];

const STORAGE_KEY_PROVIDER = 'ai_provider';
const STORAGE_KEY_PREFIX = 'ai_key_';
const STORAGE_MODEL_SUFFIX = '_model';

export async function getProvider(): Promise<ProviderId> {
  const p = await SecureStore.getItemAsync(STORAGE_KEY_PROVIDER);
  return (p as ProviderId) || 'deepseek';
}

export async function setProvider(provider: ProviderId): Promise<void> {
  await SecureStore.setItemAsync(STORAGE_KEY_PROVIDER, provider);
}

export async function getApiKey(provider?: ProviderId): Promise<string | null> {
  const p = provider || await getProvider();
  return SecureStore.getItemAsync(`${STORAGE_KEY_PREFIX}${p}`);
}

export async function setApiKey(provider: ProviderId, key: string): Promise<void> {
  await SecureStore.setItemAsync(`${STORAGE_KEY_PREFIX}${provider}`, key);
}

export async function hasApiKey(provider?: ProviderId): Promise<boolean> {
  const p = provider || await getProvider();
  const key = await getApiKey(p);
  return key !== null && key.length > 0;
}

export async function removeApiKey(provider: ProviderId): Promise<void> {
  await SecureStore.setItemAsync(`${STORAGE_KEY_PREFIX}${provider}`, '');
}

export async function getCustomModel(provider: ProviderId): Promise<string | null> {
  return SecureStore.getItemAsync(`${provider}${STORAGE_MODEL_SUFFIX}`);
}

export async function setCustomModel(provider: ProviderId, model: string): Promise<void> {
  await SecureStore.setItemAsync(`${provider}${STORAGE_MODEL_SUFFIX}`, model);
}

function getEffectiveModel(config: ProviderConfig, customModel: string | null): string {
  return customModel && customModel.trim().length > 0 ? customModel.trim() : config.model;
}

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function chatComplete(
  messages: Message[],
  options?: { temperature?: number; max_tokens?: number; provider?: ProviderId }
): Promise<string> {
  const providerId = options?.provider || await getProvider();
  const config = PROVIDERS.find(p => p.id === providerId)!;
  const apiKey = await getApiKey(providerId);
  const customModel = await getCustomModel(providerId);
  const model = getEffectiveModel(config, customModel);

  if (!apiKey) throw new Error(`No API key set for ${config.name}`);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (providerId === 'gemini') {
    headers['x-goog-api-key'] = apiKey;
  } else {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  const response = await fetch(config.baseUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.max_tokens ?? 2000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`${config.name} API error: ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export async function generateInsights(data: string, provider?: ProviderId): Promise<string> {
  return chatComplete([
    {
      role: 'system',
      content: 'You are a productivity coach for a student with ADHD. Analyze the following 20-day data and provide: 1) Key patterns noticed, 2) What they\'re doing well, 3) Areas to improve, 4) 3 specific actionable suggestions for next week. Be encouraging, specific, and concise. Format your response with clear section headers.',
    },
    {
      role: 'user',
      content: data,
    },
  ], { provider });
}

export async function queryMemory(
  query: string,
  memoryData: string,
  provider?: ProviderId
): Promise<string> {
  return chatComplete([
    {
      role: 'system',
      content: 'You are a helpful AI assistant that answers questions about a student\'s productivity data. Use the provided memory entries to answer the user\'s question accurately. If the data doesn\'t contain the answer, say so. Be concise and specific.',
    },
    {
      role: 'user',
      content: `Memory entries: ${memoryData}\n\nQuestion: ${query}`,
    },
  ], { provider });
}

export async function generateWeeklySnapshot(
  weekData: string,
  provider?: ProviderId
): Promise<string> {
  return chatComplete([
    {
      role: 'system',
      content: 'Summarize the following week of productivity data for a student with ADHD in 3-4 sentences. Be encouraging and highlight key achievements and patterns.',
    },
    {
      role: 'user',
      content: weekData,
    },
  ], { provider });
}
