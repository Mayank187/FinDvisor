import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { healthApi } from '@/api/client';
import { CheckCircle, XCircle, Download } from 'lucide-react';

export default function Settings() {
  const [health, setHealth] = useState<any>(null);

  useEffect(() => {
    healthApi.check().then(setHealth).catch(() => setHealth({ status: 'error', ollama: 'unavailable' }));
  }, []);

  return (
    <div className="space-y-6 max-w-2xl">
      <Card title="System Status">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">API Server</span>
            <Badge variant={health?.status === 'ok' ? 'success' : 'danger'}>
              {health?.status === 'ok' ? 'Connected' : 'Error'}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Database</span>
            <Badge variant="success">{health?.database || 'SQLite'}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Ollama LLM</span>
            <div className="flex items-center gap-2">
              {health?.ollama === 'connected' ? (
                <><CheckCircle size={14} className="text-emerald-400" /><Badge variant="success">Connected</Badge></>
              ) : (
                <><XCircle size={14} className="text-rose-400" /><Badge variant="danger">Unavailable</Badge></>
              )}
            </div>
          </div>
          {health?.model && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">Model</span>
              <span className="text-sm text-zinc-300 font-mono">{health.model}</span>
            </div>
          )}
        </div>
      </Card>

      <Card title="Preferences">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Currency</span>
            <span className="text-sm text-zinc-300">₹ INR (Indian Rupee)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Date Format</span>
            <span className="text-sm text-zinc-300">DD MMM YYYY</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">Theme</span>
            <span className="text-sm text-zinc-300">Dark</span>
          </div>
        </div>
      </Card>

      <Card title="Data Management">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-300">Export Transactions</p>
              <p className="text-xs text-zinc-500">Download all transactions as CSV</p>
            </div>
            <a href="/api/data/export/transactions?format=csv" download className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs text-zinc-300 transition-colors">
              <Download size={14} /> Export CSV
            </a>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-300">Export as JSON</p>
              <p className="text-xs text-zinc-500">Download all transactions as JSON</p>
            </div>
            <a href="/api/data/export/transactions?format=json" download className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs text-zinc-300 transition-colors">
              <Download size={14} /> Export JSON
            </a>
          </div>
        </div>
      </Card>

      <Card title="About">
        <div className="space-y-2 text-sm text-zinc-500">
          <p><span className="text-zinc-300 font-medium">Findvisor</span> v0.1.0</p>
          <p>A privacy-first, self-hosted personal finance advisor.</p>
          <p>All data stays on your machine. AI features powered by your local Ollama instance.</p>
          <p className="text-xs text-zinc-600 mt-3 italic">This is not a licensed financial advisor. All AI-generated content is educational guidance.</p>
        </div>
      </Card>
    </div>
  );
}
