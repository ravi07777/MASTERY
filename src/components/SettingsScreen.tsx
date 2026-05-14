import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ScreenWrapper from './ScreenWrapper';
import { useColors, THEMES, THEME_LIST, ThemeId } from '../utils/colors';
import { useStyles } from '../theme/useStyles';
import { useThemeStore } from '../stores/themeStore';
import { PROVIDERS, getProvider, setProvider, getApiKey, setApiKey, hasApiKey, removeApiKey, getCustomModel, setCustomModel } from '../api/deepseek';
import { requestNotificationPermission } from '../utils/notifications';

export default function SettingsScreen() {
  const c = useColors();
  const nav = useNavigation<any>();
  const { themeId, setTheme, mode, setMode } = useThemeStore();
  const [selectedProvider, setSelectedProvider] = useState<string>('deepseek');
  const [key, setKey] = useState('');
  const [keyExists, setKeyExists] = useState(false);
  const [model, setModel] = useState('');

  useEffect(() => {
    (async () => {
      const current = await getProvider();
      setSelectedProvider(current);
      const exists = await hasApiKey(current);
      setKeyExists(exists);
      if (exists) {
        const saved = await getApiKey(current);
        if (saved) setKey(saved);
      }
      const savedModel = await getCustomModel(current);
      if (savedModel) setModel(savedModel);
    })();
  }, []);

  const switchProvider = async (p: string) => {
    setSelectedProvider(p);
    await setProvider(p as any);
    const exists = await hasApiKey(p as any);
    setKeyExists(exists);
    if (exists) {
      const saved = await getApiKey(p as any);
      setKey(saved || '');
    } else {
      setKey('');
    }
    const savedModel = await getCustomModel(p as any);
    setModel(savedModel || '');
  };

  const handleSaveKey = async () => {
    if (!key.trim()) return;
    await setApiKey(selectedProvider as any, key.trim());
    setKeyExists(true);
    Alert.alert('Saved', `API key saved for ${PROVIDERS.find(p => p.id === selectedProvider)?.name}.`);
  };

  const handleRemoveKey = async () => {
    await removeApiKey(selectedProvider as any);
    setKey('');
    setKeyExists(false);
    Alert.alert('Removed', `API key removed for ${PROVIDERS.find(p => p.id === selectedProvider)?.name}.`);
  };

  const handleSaveModel = async () => {
    await setCustomModel(selectedProvider as any, model.trim());
    Alert.alert('Saved', 'Custom model updated.');
  };

  const handleNotifications = async () => {
    const granted = await requestNotificationPermission();
    Alert.alert('Notifications', granted ? 'Notifications enabled!' : 'Please enable notifications in settings.');
  };

  const currentProvider = PROVIDERS.find(p => p.id === selectedProvider)!;

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: c.onSurface, marginBottom: 24 }}>Settings</Text>

        {/* Theme Picker */}
        <View style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Ionicons name="color-palette" size={22} color={c.primary} />
            <Text style={{ fontSize: 18, fontWeight: '700', color: c.onSurface }}>Theme</Text>
          </View>
          {/* Dark/Light toggle */}
          <View style={{ flexDirection: 'row', backgroundColor: c.surface, borderRadius: 12, padding: 4, marginBottom: 12, alignSelf: 'flex-start' }}>
            {(['dark', 'light'] as const).map((m) => (
              <TouchableOpacity
                key={m}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: mode === m ? c.primary : 'transparent' }}
                onPress={() => setMode(m)}
              >
                <Ionicons name={m === 'dark' ? 'moon' : 'sunny'} size={16} color={mode === m ? c.onPrimary : c.onSurfaceVariant} />
                <Text style={{ fontSize: 14, fontWeight: '600', color: mode === m ? c.onPrimary : c.onSurfaceVariant }}>{m === 'dark' ? 'Dark' : 'Light'}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {THEME_LIST.map((t) => {
                const active = t.id === themeId;
                const tc = mode === 'dark' ? THEMES[t.id].dark : THEMES[t.id].light;
                return (
                  <TouchableOpacity
                    key={t.id}
                    style={{
                      width: 100, padding: 12, borderRadius: 12,
                      backgroundColor: c.surfaceVariant,
                      alignItems: 'center', gap: 6,
                      borderWidth: active ? 2 : 0,
                      borderColor: active ? tc.primary : 'transparent',
                    }}
                    onPress={() => setTheme(t.id)}
                  >
                    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: tc.primary }} />
                    <View style={{ width: 32, height: 6, borderRadius: 3, backgroundColor: tc.secondary }} />
                    <View style={{ width: 32, height: 6, borderRadius: 3, backgroundColor: tc.tertiary }} />
                    <Text style={{ fontSize: 11, fontWeight: '600', color: c.onSurface, textAlign: 'center' }}>{t.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* AI Provider */}
        <View style={{ backgroundColor: c.surfaceVariant, borderRadius: 16, padding: 16, marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Ionicons name="key" size={22} color={c.warning} />
            <Text style={{ fontSize: 18, fontWeight: '700', color: c.onSurface }}>AI Provider</Text>
            {!keyExists && (
              <View style={{ backgroundColor: c.error, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
                <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '700' }}>KEY NEEDED</Text>
              </View>
            )}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {PROVIDERS.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={{
                    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
                    backgroundColor: selectedProvider === p.id ? c.primary : c.background,
                    borderWidth: 1,
                    borderColor: selectedProvider === p.id ? c.primary : c.outlineVariant,
                  }}
                  onPress={() => switchProvider(p.id)}
                >
                  <Text style={{ color: selectedProvider === p.id ? c.onPrimary : c.onSurfaceVariant, fontWeight: '600', fontSize: 13 }}>{p.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={{ color: c.onSurfaceVariant, fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 8 }}>
            API Key for {currentProvider.name}{keyExists ? ' ✓ Saved' : ''}
          </Text>
          <TextInput
            style={{ backgroundColor: c.background, borderRadius: 12, padding: 14, fontSize: 15, color: c.onSurface, marginBottom: 10, borderWidth: 1, borderColor: c.outlineVariant }}
            value={key}
            onChangeText={setKey}
            placeholder={selectedProvider === 'gemini' ? 'AIza...' : 'sk-...'}
            placeholderTextColor={c.onSurfaceVariant}
            secureTextEntry
            autoCapitalize="none"
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity style={{ flex: 1, backgroundColor: c.primary, borderRadius: 10, padding: 14, alignItems: 'center' }} onPress={handleSaveKey}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Save Key</Text>
            </TouchableOpacity>
            {keyExists && (
              <TouchableOpacity style={{ flex: 1, backgroundColor: c.error, borderRadius: 10, padding: 14, alignItems: 'center' }} onPress={handleRemoveKey}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Custom Model Override */}
          <Text style={{ color: c.onSurfaceVariant, fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 16 }}>
            Model (optional — leave blank for default)
          </Text>
          <TextInput
            style={{ backgroundColor: c.background, borderRadius: 12, padding: 14, fontSize: 15, color: c.onSurface, marginBottom: 6, borderWidth: 1, borderColor: c.outlineVariant }}
            value={model}
            onChangeText={setModel}
            placeholder={currentProvider.model}
            placeholderTextColor={c.onSurfaceVariant}
            autoCapitalize="none"
          />
          <Text style={{ color: c.onSurfaceVariant, fontSize: 11, marginBottom: 8 }}>
            Default: {currentProvider.model}
          </Text>
          <TouchableOpacity style={{ backgroundColor: c.secondary, borderRadius: 10, padding: 14, alignItems: 'center' }} onPress={handleSaveModel}>
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Save Model</Text>
          </TouchableOpacity>
        </View>

        {/* Notifications */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: c.onSurface, marginBottom: 12 }}>Notifications</Text>
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.surfaceVariant, borderRadius: 12, padding: 16, marginBottom: 8 }}
            onPress={handleNotifications}
          >
            <Ionicons name="notifications" size={22} color={c.primary} />
            <Text style={{ color: c.onSurface, fontSize: 15, fontWeight: '600' }}>Configure Notification Permissions</Text>
          </TouchableOpacity>
        </View>

        {/* Memory System */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: c.onSurface, marginBottom: 12 }}>Memory System</Text>
          {[
            { name: 'MemoryTimeline', icon: 'time', label: 'Memory Timeline' },
            { name: 'AIQuery', icon: 'chatbubbles', label: 'AI Memory Query' },
            { name: 'MemoryArchive', icon: 'archive', label: 'Memory Archive' },
          ].map((item) => (
            <TouchableOpacity
              key={item.name}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.surfaceVariant, borderRadius: 12, padding: 16, marginBottom: 8 }}
              onPress={() => nav.navigate(item.name)}
            >
              <Ionicons name={item.icon as any} size={22} color={c.primary} />
              <Text style={{ color: c.onSurface, fontSize: 15, fontWeight: '600' }}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Text style={{ color: c.onSurfaceVariant, fontSize: 12 }}>MASTERY v1.0.0</Text>
          <Text style={{ color: c.onSurfaceVariant, fontSize: 12 }}>Built for students with ADHD</Text>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
