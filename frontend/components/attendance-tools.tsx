'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import * as QRCode from 'qrcode';

type Worker = { id: string; name: string; trade?: string };
type ScanResult = { state: string; worker: Worker; project: { name: string }; attendance: { checkInAt: string; checkOutAt?: string | null } };

export function QrAttendanceTools({ projectId, projectName, workers, settings }: { projectId?: string; projectName?: string; workers: Worker[]; settings?: { startTime?: string; endTime?: string; graceMinutes?: number; timeZone?: string; checkInWindow?: boolean } }) {
  const [workerId, setWorkerId] = useState('');
  const [qr, setQr] = useState('');
  const [scanValue, setScanValue] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [camera, setCamera] = useState(false);
  const [startTime, setStartTime] = useState(settings?.startTime || '08:00');
  const [endTime, setEndTime] = useState(settings?.endTime || '17:00');
  const [graceMinutes, setGraceMinutes] = useState(settings?.graceMinutes ?? 10);
  const [timeZone, setTimeZone] = useState(settings?.timeZone || 'Asia/Karachi');
  const [checkInWindow, setCheckInWindow] = useState(settings?.checkInWindow || false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const scanning = useRef(false);

  useEffect(() => () => { stream.current?.getTracks().forEach(track => track.stop()); }, []);
  useEffect(() => {
    let active = true;
    void fetch(`/api/projects/${projectId}/attendance-settings`, { cache: 'no-store' }).then(response => response.ok ? response.json() : null).then(data => {
      if (!active || !data?.attendanceSettings) return;
      const value = data.attendanceSettings;
      setStartTime(value.startTime || '08:00'); setEndTime(value.endTime || '17:00'); setGraceMinutes(value.graceMinutes ?? 10); setTimeZone(value.timeZone || 'Asia/Karachi'); setCheckInWindow(value.checkInWindow === true);
    }).catch(() => {});
    return () => { active = false; };
  }, [projectId]);

  async function generate() {
    setError(''); setResult(null); setBusy(true);
    try {
      const response = await fetch('/api/attendance/token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ projectId, workerId }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to generate a worker QR code.');
      const image = await QRCode.toDataURL(data.token, { errorCorrectionLevel: 'M', margin: 2, width: 280, color: { dark: '#152016', light: '#ffffff' } });
      setQr(image);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to generate a worker QR code.'); }
    finally { setBusy(false); }
  }

  async function scan(value = scanValue, method: 'camera' | 'hardware' = 'hardware') {
    if (!value.trim() || scanning.current) return;
    scanning.current = true; setError(''); setBusy(true);
    try {
      const response = await fetch('/api/attendance/scan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: value.trim(), method }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Attendance could not be recorded.');
      setResult(data as ScanResult); setScanValue('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Attendance could not be recorded.'); }
    finally { setBusy(false); scanning.current = false; }
  }

  async function startCamera() {
    setError('');
    const Constructor = (window as Window & { BarcodeDetector?: new (options?: { formats: string[] }) => { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (!Constructor) { setError('Camera QR scanning is not supported by this browser. Use a compatible Android Chrome device or a USB QR scanner.'); return; }
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      stream.current = media;
      if (video.current) { video.current.srcObject = media; await video.current.play(); }
      setCamera(true);
      const detector = new Constructor({ formats: ['qr_code'] });
      const poll = async () => {
        if (!stream.current || !video.current || scanning.current) return;
        try { const codes = await detector.detect(video.current); if (codes[0]?.rawValue) { await scan(codes[0].rawValue, 'camera'); stopCamera(); return; } } catch {}
        if (stream.current) window.setTimeout(poll, 180);
      };
      window.setTimeout(poll, 180);
    } catch { setError('Camera access was denied or unavailable. Check this device’s camera permission.'); }
  }

  function stopCamera() { stream.current?.getTracks().forEach(track => track.stop()); stream.current = null; setCamera(false); }
  function submitScan(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void scan(scanValue, 'hardware'); }

  async function saveShift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/attendance-settings`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ startTime, endTime, graceMinutes: Number(graceMinutes), timeZone, checkInWindow }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Unable to save shift settings.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save shift settings.'); }
    finally { setBusy(false); }
  }

  const [qrWorkerName, setQrWorkerName] = useState('');
  const [wedgeMode, setWedgeMode] = useState(false);
  const scanInputRef = useRef<HTMLInputElement>(null);
  const lastScanRef = useRef<{ token: string; at: number } | null>(null);

  function printQrBadge() {
    if (!qr) return;
    const win = window.open('', '_blank', 'width=420,height=540');
    if (!win) return;
    const safeWorker = (qrWorkerName || 'SiteBridge Worker').replace(/[<>&"]/g, '');
    const safeProject = (projectName || 'Assigned Site').replace(/[<>&"]/g, '');
    win.document.write(`<!doctype html><html><head><title>SiteBridge Worker QR</title><style>body{font-family:Inter,Arial,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#fff;color:#111} .card{border:2px solid #111;border-radius:12px;padding:24px;text-align:center;width:280px} .tag{font:700 10px monospace;letter-spacing:.12em;color:#b57700;margin-bottom:8px} h2{margin:0 0 4px;font-size:18px} p{margin:0 0 16px;color:#555;font-size:12px} img{width:200px;height:200px;border:1px solid #eee;border-radius:8px} .foot{margin-top:12px;font:10px monospace;color:#777}</style></head><body><div class="card"><div class="tag">SITEBRIDGE / ATTENDANCE ID</div><h2>${safeWorker}</h2><p>${safeProject}</p><img src="${qr}" alt="Worker QR" /><div class="foot">OPAQUE TOKEN · NO PERSONAL DATA</div></div><script>window.onload=()=>{window.print();}</script></body></html>`);
    win.document.close();
  }

  return <div className="attendance-tools">
    <section className="attendance-tool-card">
      <span className="live-eyebrow">SHIFT RULES / {projectName || 'PROJECT'}</span><h4>Set the attendance window</h4>
      <form className="attendance-settings-form" onSubmit={saveShift}>
        <label>Start<input type="time" value={startTime} onChange={event => setStartTime(event.target.value)} required/></label>
        <label>End<input type="time" value={endTime} onChange={event => setEndTime(event.target.value)} required/></label>
        <label>Late grace (minutes)<input type="number" min="0" max="180" value={graceMinutes} onChange={event => setGraceMinutes(Number(event.target.value))} required/></label>
        <label>Time zone<input value={timeZone} onChange={event => setTimeZone(event.target.value)} maxLength={64} placeholder="Asia/Karachi" required/></label>
        <label className="attendance-window-check"><input type="checkbox" checked={checkInWindow} onChange={event => setCheckInWindow(event.target.checked)}/> Restrict check-in to this shift</label>
        <button className="live-secondary" disabled={busy || !projectId}>Save shift rules</button>
      </form>
      <p>Both camera and hardware scans use these rules. Late arrivals and early departures are stored with attendance.</p>
    </section>
    <section className="attendance-tool-card">
      <span className="live-eyebrow">WORKER ID / QR</span><h4>Issue an attendance code</h4>
      <p>A revocable opaque code links this worker to {projectName || 'the selected project'}. It contains no personal details.</p>
      <div className="attendance-tool-row">
        <select aria-label="Choose worker" value={workerId} onChange={event => { setWorkerId(event.target.value); const w = workers.find(x => x.id === event.target.value); setQrWorkerName(w?.name || ''); }} disabled={!workers.length}>
          <option value="">Choose a worker</option>{workers.map(worker => <option key={worker.id} value={worker.id}>{worker.name}{worker.trade ? ` · ${worker.trade}` : ''}</option>)}
        </select>
        <button className="live-primary" disabled={!projectId || !workerId || busy} onClick={generate}>{busy ? 'Working…' : 'Generate code'}</button>
      </div>
      {qr && <div className="attendance-qr-result"><img src={qr} alt="Worker attendance QR code"/><p>Show this code to the attendance scanner. Generating a replacement revokes the previous code.</p><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><a className="live-secondary" href={qr} download={`sitebridge-worker-${workerId}.png`}>Download PNG</a><button type="button" className="live-secondary" onClick={printQrBadge}>Print QR card</button></div></div>}
    </section>
    <section className="attendance-tool-card">
      <span className="live-eyebrow">SITE CHECK-IN / CHECK-OUT</span><h4>Scan attendance</h4>
      <p>Use an Android camera, or enable USB/Bluetooth keyboard-wedge scanner mode for dedicated QR readers.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        {!camera && <button type="button" className="live-secondary" onClick={startCamera}>Open device camera</button>}
        <button type="button" className="live-secondary" onClick={() => { setWedgeMode(v => !v); setTimeout(() => scanInputRef.current?.focus(), 50); }}>{wedgeMode ? 'Scanner lock: ON' : 'Dedicated scanner mode'}</button>
      </div>
      {camera && <div className="attendance-camera"><video ref={video} muted playsInline aria-label="Attendance QR camera preview"/><button type="button" className="live-secondary" onClick={stopCamera}>Stop camera</button></div>}
      <form className="attendance-scan-form" onSubmit={(e) => {
        e.preventDefault();
        const trimmed = scanValue.trim();
        const now = Date.now();
        if (lastScanRef.current && lastScanRef.current.token === trimmed && now - lastScanRef.current.at < 2500) {
          setError('Duplicate scan ignored. Wait 2 seconds before scanning the same badge again.');
          return;
        }
        lastScanRef.current = { token: trimmed, at: now };
        submitScan(e);
      }}><input ref={scanInputRef} aria-label="QR scanner input" value={scanValue} onChange={event => setScanValue(event.target.value)} placeholder={wedgeMode ? 'Ready for USB/Bluetooth scanner input…' : 'Scan with a connected QR reader'}/><button className="live-primary" disabled={busy || !scanValue.trim()}>Record scan</button></form>
      {result && <div className="attendance-scan-result" role="status"><strong>{result.worker.name}</strong><span>{result.project.name} · {result.state === 'checked-in' ? 'Checked in' : 'Checked out'}</span><small>{new Date(result.state === 'checked-in' ? result.attendance.checkInAt : result.attendance.checkOutAt || Date.now()).toLocaleString()}</small></div>}
      {error && <p className="attendance-tool-error" role="alert">{error}</p>}
    </section>
  </div>;
}

export function AiOperationsPanel({ projects }: { projects: { _id: string; name: string }[] }) {
  const [task, setTask] = useState('operational-analysis');
  const [projectId, setProjectId] = useState(projects[0]?._id || '');
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [answer, setAnswer] = useState('');
  const [provider, setProvider] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setAnswer(''); setError('');
    try {
      let imageData: { mimeType: string; data: string } | undefined;
      if (image) imageData = { mimeType: image.type, data: await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1] || ''); reader.onerror = () => reject(new Error('Unable to read this image.')); reader.readAsDataURL(image); }) };
      const response = await fetch('/api/ai/assist', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ task, projectId: projectId || undefined, prompt, ...(imageData ? { image: imageData } : {}) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI assistance is unavailable.');
      setAnswer(data.answer); setProvider(data.provider);
    } catch (e) { setError(e instanceof Error ? e.message : 'AI assistance is unavailable.'); }
    finally { setBusy(false); }
  }

  return <section className="live-panel ai-operations-panel"><div className="live-panel-head"><div><span className="live-eyebrow">SITEBRIDGE INTELLIGENCE</span><h3>Ask the right model for the work.</h3><p>Operational analysis uses Claude, image review uses Gemini, and workflow drafts use Agent Platform.</p></div></div>
    <form className="ai-operations-form" onSubmit={submit}>
      <label>Task<select value={task} onChange={event => setTask(event.target.value)}><option value="operational-analysis">Project performance analysis · Claude</option><option value="workflow-draft">Prepare an operations workflow · Agent Platform</option><option value="multimodal-review">Review site photo or material receipt · Gemini</option></select></label>
      <label>Project<select value={projectId} onChange={event => setProjectId(event.target.value)} required><option value="">Choose project</option>{projects.map(project => <option key={project._id} value={project._id}>{project.name}</option>)}</select></label>
      {task === 'multimodal-review' && <label>Site image (JPEG, PNG or WebP; max 3.5 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { const file = event.target.files?.[0] || null; setImage(file && file.size <= 3_500_000 ? file : null); if (file && file.size > 3_500_000) setError('Choose an image smaller than 3.5 MB.'); else setError(''); }}/></label>}
      <label>What do you need to understand?<textarea required minLength={3} maxLength={2400} rows={4} value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Ask for a summary, risks, or a suggested next step."/></label>
      <button className="live-primary" disabled={busy || !projectId || (task === 'multimodal-review' && !image)}>{busy ? 'Preparing…' : 'Run analysis'}</button>
    </form>
    {answer && <article className="ai-answer" aria-live="polite"><span className="live-eyebrow">{provider.toUpperCase()} / SUGGESTION</span><p>{answer}</p></article>}{error && <p className="attendance-tool-error" role="alert">{error}</p>}
  </section>;
}
