import { FormEvent, useState, type ReactNode } from 'react';
import type { LoadEntry, OutputFormat, SharedLetterDetails } from '../types/loadForm';
import { formatLetterDate, validateLetterData } from '../utils/letterHelpers';
import { generateDocx } from '../utils/generateDocx';
import { generatePdf } from '../utils/generatePdf';

const emptyShared: SharedLetterDetails = {
  carrierName: '',
  carrierState: '',
  carrierMc: '',
  debtorName: '',
  brokerState: '',
  brokerMc: '',
};

function createLoadEntry(): LoadEntry {
  return { id: crypto.randomUUID(), loadId: '' };
}

interface FieldProps {
  label: string;
  children: ReactNode;
  className?: string;
}

function Field({ label, children, className = '' }: FieldProps) {
  return (
    <label className={`block ${className}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

interface PartySectionProps {
  title: string;
  subtitle: string;
  name: string;
  state: string;
  mc: string;
  namePlaceholder: string;
  statePlaceholder: string;
  mcPlaceholder: string;
  onNameChange: (v: string) => void;
  onStateChange: (v: string) => void;
  onMcChange: (v: string) => void;
}

function PartySection({
  title,
  subtitle,
  name,
  state,
  mc,
  namePlaceholder,
  statePlaceholder,
  mcPlaceholder,
  onNameChange,
  onStateChange,
  onMcChange,
}: PartySectionProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2 className="panel-title">{title}</h2>
        <p className="panel-subtitle">{subtitle}</p>
      </div>
      <div className="space-y-3">
        <Field label="Company name">
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className="input-field"
            placeholder={namePlaceholder}
            required
          />
        </Field>
        <div className="grid grid-cols-[5rem_1fr] gap-3">
          <Field label="State">
            <input
              type="text"
              value={state}
              onChange={(e) => onStateChange(e.target.value.toUpperCase())}
              className="input-field text-center uppercase tracking-widest"
              placeholder={statePlaceholder}
              maxLength={2}
              required
            />
          </Field>
          <Field label="MC#">
            <input
              type="text"
              value={mc}
              onChange={(e) => onMcChange(e.target.value)}
              className="input-field"
              placeholder={mcPlaceholder}
              required
            />
          </Field>
        </div>
      </div>
    </section>
  );
}

interface ReleaseLetterFormProps {
  onLogout: () => void;
}

export function ReleaseLetterForm({ onLogout }: ReleaseLetterFormProps) {
  const [shared, setShared] = useState<SharedLetterDetails>(emptyShared);
  const [loads, setLoads] = useState<LoadEntry[]>([createLoadEntry()]);
  const [format, setFormat] = useState<OutputFormat>('both');
  const [generating, setGenerating] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const updateShared = (field: keyof SharedLetterDetails, value: string) => {
    setShared((prev) => ({ ...prev, [field]: value }));
  };

  const updateLoad = (id: string, loadId: string) => {
    setLoads((prev) => prev.map((l) => (l.id === id ? { ...l, loadId } : l)));
  };

  const addLoad = () => setLoads((prev) => [...prev, createLoadEntry()]);

  const removeLoad = (id: string) => {
    setLoads((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);

    const date = formatLetterDate();

    for (const load of loads) {
      const data = { ...shared, loadId: load.loadId.trim(), date };
      if (validateLetterData(data).length > 0) {
        setStatus({ type: 'error', message: 'Please complete all fields for every load.' });
        return;
      }
    }

    setGenerating(true);

    try {
      for (const load of loads) {
        const data = { ...shared, loadId: load.loadId.trim(), date };
        if (format === 'pdf' || format === 'both') await generatePdf(data);
        if (format === 'docx' || format === 'both') await generateDocx(data);
      }
      const count = loads.length;
      setStatus({
        type: 'success',
        message: `Generated ${count} release letter${count > 1 ? 's' : ''} successfully.`,
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Generation failed.',
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="app-container">
        <header className="app-header">
          <div className="flex items-center gap-3">
            <div className="brand-mark">TF</div>
            <div>
              <h1 className="app-title">Release Letter Generator</h1>
              <p className="app-meta">
                TRU Funding LLC · Letter date:{' '}
                <span className="text-slate-300">{formatLetterDate()}</span>
              </p>
            </div>
          </div>
          <button type="button" onClick={onLogout} className="btn-secondary">
            Sign out
          </button>
        </header>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <PartySection
              title="Carrier"
              subtitle="Generated by"
              name={shared.carrierName}
              state={shared.carrierState}
              mc={shared.carrierMc}
              namePlaceholder="RONIN FREIGHT LOGISTICS LLC"
              statePlaceholder="AZ"
              mcPlaceholder="1315178"
              onNameChange={(v) => updateShared('carrierName', v)}
              onStateChange={(v) => updateShared('carrierState', v)}
              onMcChange={(v) => updateShared('carrierMc', v)}
            />
            <PartySection
              title="Debtor / Broker"
              subtitle="Authorized to pay"
              name={shared.debtorName}
              state={shared.brokerState}
              mc={shared.brokerMc}
              namePlaceholder="FREIGHTSOURCE LLC"
              statePlaceholder="GA"
              mcPlaceholder="25039"
              onNameChange={(v) => updateShared('debtorName', v)}
              onStateChange={(v) => updateShared('brokerState', v)}
              onMcChange={(v) => updateShared('brokerMc', v)}
            />
          </div>

          <section className="panel">
            <div className="panel-header flex items-start justify-between gap-3">
              <div>
                <h2 className="panel-title">Load numbers</h2>
                <p className="panel-subtitle">One release letter per load</p>
              </div>
              <button type="button" onClick={addLoad} className="btn-secondary shrink-0">
                + Add load
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {loads.map((load, index) => (
                <div key={load.id} className="load-row">
                  <Field label={`Load #${index + 1}`}>
                    <input
                      type="text"
                      value={load.loadId}
                      onChange={(e) => updateLoad(load.id, e.target.value)}
                      className="input-field"
                      placeholder="LD49598SH"
                      required
                    />
                  </Field>
                  {loads.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLoad(load.id)}
                      className="load-remove"
                      aria-label={`Remove load ${index + 1}`}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <div className="action-bar">
            <div>
              <p className="field-label mb-2">Output format</p>
              <div className="format-group">
                {(['pdf', 'docx', 'both'] as OutputFormat[]).map((opt) => (
                  <label key={opt} className={`format-option ${format === opt ? 'is-active' : ''}`}>
                    <input
                      type="radio"
                      name="format"
                      value={opt}
                      checked={format === opt}
                      onChange={() => setFormat(opt)}
                      className="sr-only"
                    />
                    {opt === 'both' ? 'PDF + DOCX' : opt.toUpperCase()}
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={generating} className="btn-primary generate-btn">
              {generating ? 'Generating…' : `Generate ${loads.length} letter${loads.length > 1 ? 's' : ''}`}
            </button>
          </div>

          {status && (
            <div className={`status-banner ${status.type === 'success' ? 'is-success' : 'is-error'}`}>
              {status.message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
