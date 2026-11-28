import React, { useState } from 'react';
import { restoreBackup } from '../core/backup.mjs';
import { initialState, type State } from '../core/focus.mjs';

type Props = { replace: (value: State) => Promise<void>; exportData: () => Promise<void> };

export function PersonalData({replace, exportData}: Props) {
  const [pending, setPending] = useState<{ label: string; state: State } | null>(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  async function choose(file?: File) {
    setPending(null);
    setMessage('');
    if (!file) return;
    try {
      if (file.size > 16 * 1024 * 1024) throw Error('The backup exceeds the 16 MB import limit.');
      const state = restoreBackup(JSON.parse(await file.text()));
      setPending({label:'Restore backup',state});
    } catch (error) { setMessage(String(error)); }
  }
  async function confirm() {
    if (!pending) return;
    setSaving(true);
    try {
      await replace(pending.state);
      setMessage(pending.label === 'Restore backup' ? 'Backup restored.' : 'Personal library cleared.');
      setPending(null);
    } catch (error) { setMessage(String(error)); }
    finally { setSaving(false); }
  }
  return <section className="panel personal-data"><h3>Personal data</h3>
    <p>Back up your saved notes, tasks, sessions and settings on this device.</p>
    <button onClick={exportData}>Export personal data</button>
    <label>Choose backup <input type="file" accept=".json,application/json" disabled={saving || !!pending}
      onChange={e=>{const file=e.target.files?.[0]; e.target.value=''; void choose(file);}}/></label>
    <button disabled={saving || !!pending} onClick={()=>{setMessage('');setPending({label:'Clear library',state:initialState()});}}>Clear personal library</button>
    {pending && <div><p>{pending.label === 'Restore backup' ? 'Replace this library with '+pending.state.tasks.length+' tasks and '+pending.state.history.length+' sessions from the backup?' : 'Clear all saved tasks, sessions, notes and settings on this device?'} Unsaved notes will also be discarded.</p>
    <button disabled={saving} onClick={confirm}>{pending.label}</button> <button disabled={saving} onClick={()=>setPending(null)}>Cancel</button></div>}
    <p role="status">{message}</p></section>;
}
