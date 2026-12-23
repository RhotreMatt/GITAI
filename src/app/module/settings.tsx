import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import ScreenShell from '../../components/ScreenShell';
import { Card, Field, GhostButton, H2, PrimaryButton } from '../../components/ui';
import { clearAllData } from '../../data/repos';
import { loadDemoData } from '../../data/seed';
import { getApiUrl, setApiUrl } from '../../lib/api';
import { confirmAction, errorMessage, notify } from '../../lib/notify';
import { colors } from '../../theme';

export default function Settings() {
  const [url, setUrl] = useState('');

  useEffect(() => {
    getApiUrl().then(setUrl);
  }, []);

  async function saveUrl() {
    await setApiUrl(url);
    notify('Saved', url.trim() ? 'Backend URL saved.' : 'Backend URL cleared.');
  }

  async function test() {
    try {
      const res = await fetch(`${url.trim().replace(/\/+$/, '')}/health`);
      notify(res.ok ? 'Connected' : 'Reached the server', `Status ${res.status}`);
    } catch (e) {
      notify('Cannot reach the backend', errorMessage(e));
    }
  }

  return (
    <ScreenShell title="Settings">
      <Card>
        <H2>Backend connection</H2>
        <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 18, marginBottom: 12 }}>
          Needed for AI question extraction and answer-sheet reading. Use your computer's local address, for example
          http://192.168.1.20:8000 (phone and computer on the same network).
        </Text>
        <Field label="Backend URL" placeholder="http://192.168.1.20:8000" autoCapitalize="none" autoCorrect={false} value={url} onChangeText={setUrl} />
        <PrimaryButton label="Save" onPress={saveUrl} />
        <Text style={{ height: 8 }} />
        <GhostButton label="Test connection" onPress={test} disabled={!url.trim()} />
      </Card>

      <Card>
        <H2>Data</H2>
        <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 18, marginBottom: 12 }}>
          Data is stored on this device only.
        </Text>
        <GhostButton
          label="Load demo data"
          onPress={() =>
            confirmAction('Load demo data', 'This replaces everything currently stored.', async () => {
              await loadDemoData();
              notify('Done', 'Demo data loaded. Open the Dashboard.');
            }, 'Replace')
          }
        />
        <Text style={{ height: 8 }} />
        <GhostButton
          label="Erase all data"
          onPress={() =>
            confirmAction('Erase all data', 'This cannot be undone.', async () => {
              await clearAllData();
              notify('Done', 'All data erased.');
            }, 'Erase')
          }
        />
      </Card>
    </ScreenShell>
  );
}
