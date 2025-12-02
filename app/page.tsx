'use client';

import { useEffect, useMemo, useState } from "react";
import {
  AlarmClock,
  ArrowLeftRight,
  Edit3,
  Moon,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2
} from "lucide-react";

type WeightEntry = {
  id: string;
  plateNumber: string;
  yukBilanKg: number;
  yuksizKg: number;
  sofVazinKg: number;
  date: string;
  summa: number;
  checkNumber: string;
};

const initialEntries: WeightEntry[] = [
  {
    id: "seed-1",
    plateNumber: "UZ-10-AAA",
    yukBilanKg: 52000,
    yuksizKg: 18000,
    sofVazinKg: 34000,
    date: new Date().toISOString().slice(0, 10),
    summa: 30000,
    checkNumber: "CHK-4521"
  },
  {
    id: "seed-2",
    plateNumber: "UZ-20-BBB",
    yukBilanKg: 48000,
    yuksizKg: 15000,
    sofVazinKg: 33000,
    date: new Date().toISOString().slice(0, 10),
    summa: 40000,
    checkNumber: "CHK-4522"
  }
];

const searchEscape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default function DashboardPage() {
  const [entries, setEntries] = useState<WeightEntry[]>(initialEntries);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [form, setForm] = useState({
    plateNumber: "",
    yukBilanKg: "",
    yuksizKg: "",
    date: new Date().toISOString().slice(0, 10),
    summa: "30000",
    checkNumber: ""
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const alarmContext = new AudioContext();
    const playAlarm = () => {
      const oscillator = alarmContext.createOscillator();
      const gain = alarmContext.createGain();
      oscillator.type = "sawtooth";
      oscillator.frequency.setValueAtTime(880, alarmContext.currentTime);
      gain.gain.setValueAtTime(0.0001, alarmContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.2, alarmContext.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, alarmContext.currentTime + 0.6);
      oscillator.connect(gain);
      gain.connect(alarmContext.destination);
      oscillator.start();
      oscillator.stop(alarmContext.currentTime + 0.6);
    };

    playAlarm();
    const interval = setInterval(playAlarm, 8000);

    return () => {
      clearInterval(interval);
      alarmContext.close().catch(() => {});
    };
  }, []);

  const computedSofVazin = useMemo(() => {
    const yukBilan = Number(form.yukBilanKg) || 0;
    const yuksiz = Number(form.yuksizKg) || 0;
    const difference = yukBilan - yuksiz;
    return difference > 0 ? difference : 0;
  }, [form.yukBilanKg, form.yuksizKg]);

  const normalizedTerm = searchTerm.trim().toLowerCase();

  const filteredEntries = useMemo(() => {
    if (!normalizedTerm) {
      return entries;
    }
    return entries.filter((entry) =>
      [entry.plateNumber, entry.checkNumber, entry.date, entry.summa.toString()]
        .join(" ")
        .toLowerCase()
        .includes(normalizedTerm)
    );
  }, [entries, normalizedTerm]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === "plateNumber" && editingId) {
      setEditingId(null);
    }
  };

  const handleSubmit = () => {
    if (!form.plateNumber || !form.yukBilanKg || !form.yuksizKg) {
      return;
    }

    const payload: WeightEntry = {
      id: editingId ?? (crypto.randomUUID ? crypto.randomUUID() : `entry-${Date.now()}`),
      plateNumber: form.plateNumber.trim().toUpperCase(),
      yukBilanKg: Number(form.yukBilanKg),
      yuksizKg: Number(form.yuksizKg),
      sofVazinKg: computedSofVazin,
      date: form.date,
      summa: Number(form.summa),
      checkNumber: form.checkNumber.trim().toUpperCase()
    };

    setEntries((prev) => {
      if (editingId) {
        return prev.map((entry) => (entry.id === editingId ? payload : entry));
      }
      return [payload, ...prev];
    });

    resetForm();
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      plateNumber: "",
      yukBilanKg: "",
      yuksizKg: "",
      date: new Date().toISOString().slice(0, 10),
      summa: "30000",
      checkNumber: ""
    });
  };

  const handleEdit = (entry: WeightEntry) => {
    setEditingId(entry.id);
    setForm({
      plateNumber: entry.plateNumber,
      yukBilanKg: entry.yukBilanKg.toString(),
      yuksizKg: entry.yuksizKg.toString(),
      date: entry.date,
      summa: entry.summa.toString(),
      checkNumber: entry.checkNumber
    });
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const highlightMatch = (value: string) => {
    if (!normalizedTerm) {
      return value;
    }
    const pattern = new RegExp(`(${searchEscape(normalizedTerm)})`, "ig");
    const segments = value.split(pattern);
    return segments.map((segment, index) =>
      index % 2 === 1 ? (
        <span key={`${segment}-${index}`} className="search-match">
          {segment}
        </span>
      ) : (
        segment
      )
    );
  };

  const handleRelay = () => {
    setEntries(initialEntries);
    resetForm();
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  return (
    <main className="min-h-screen w-full px-6 py-10">
      <section className="mx-auto max-w-6xl space-y-6">
        <header className="glass-panel flex flex-col gap-6 rounded-3xl p-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-desert-500/30">
                <span className="text-3xl" aria-hidden="true">
                  🐪🐪
                </span>
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-wide text-white">
                  Caravan Weighbridge Control
                </h1>
                <p className="text-sm text-white/60">Add · Delete · Edit · Relay · Monitor</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 rounded-full bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-200">
                <AlarmClock className="h-5 w-5 animate-alarm-pulse" aria-hidden="true" />
                Active Alarm
              </div>
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
              <button
                type="button"
                onClick={handleReload}
                className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
              >
                <RefreshCw className="h-4 w-4" />
                Reload
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <label className="glass-panel flex flex-1 items-center gap-3 rounded-full px-5 py-3 text-white/70">
              <Moon className="h-5 w-5 text-white/60" aria-hidden="true" />
              <input
                className="w-full bg-transparent text-base text-white placeholder:text-white/40 focus:outline-none"
                placeholder="Search plate, date, check number or price..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <Search className="h-5 w-5 text-white/60" aria-hidden="true" />
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleRelay}
                className="glass-panel flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <ArrowLeftRight className="h-4 w-4" />
                Relay
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="glass-panel flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Clear Form
              </button>
            </div>
          </div>
        </header>

        <section className="glass-panel rounded-3xl p-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/70">Plate Number</label>
              <input
                value={form.plateNumber}
                onChange={(event) => handleChange("plateNumber", event.target.value)}
                placeholder="e.g. UZ-30-CCC"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-desert-400/60"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/70">Yuk bilan (Kg)</label>
              <input
                value={form.yukBilanKg}
                onChange={(event) => handleChange("yukBilanKg", event.target.value)}
                type="number"
                min={0}
                placeholder="Loaded weight"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-desert-400/60"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/70">Yuksiz (Kg)</label>
              <input
                value={form.yuksizKg}
                onChange={(event) => handleChange("yuksizKg", event.target.value)}
                type="number"
                min={0}
                placeholder="Empty weight"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-desert-400/60"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/70">Sof Vazin (Kg)</label>
              <input
                value={computedSofVazin.toString()}
                readOnly
                className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-desert-400/60"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/70">Date</label>
              <input
                value={form.date}
                onChange={(event) => handleChange("date", event.target.value)}
                type="date"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-desert-400/60"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/70">Summa</label>
              <select
                value={form.summa}
                onChange={(event) => handleChange("summa", event.target.value)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-desert-400/60"
              >
                <option value="30000">30,000</option>
                <option value="40000">40,000</option>
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/70">Add-on Check Number</label>
              <input
                value={form.checkNumber}
                onChange={(event) => handleChange("checkNumber", event.target.value)}
                placeholder="e.g. CHK-4523"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-desert-400/60"
              />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleSubmit}
              className="flex items-center gap-2 rounded-full bg-desert-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-desert-500/40 transition hover:bg-desert-400"
            >
              <Plus className="h-4 w-4" />
              {editingId ? "Update Entry" : "Add Entry"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </section>

        <section className="glass-panel overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table>
              <thead className="bg-white/5 text-left">
                <tr>
                  <th>Plate_Number</th>
                  <th>Yuk_bilan</th>
                  <th>Sana (Date)</th>
                  <th>Yuksiz</th>
                  <th>Sof_Vazin</th>
                  <th>Price</th>
                  <th>Check_No</th>
                  <th className="text-center">Edit</th>
                  <th className="text-center">Delete</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="even:bg-white/5">
                    <td>{highlightMatch(entry.plateNumber)}</td>
                    <td>{highlightMatch(entry.yukBilanKg.toLocaleString())}</td>
                    <td>{highlightMatch(entry.date)}</td>
                    <td>{highlightMatch(entry.yuksizKg.toLocaleString())}</td>
                    <td>{highlightMatch(entry.sofVazinKg.toLocaleString())}</td>
                    <td>{highlightMatch(entry.summa.toLocaleString())}</td>
                    <td>{highlightMatch(entry.checkNumber)}</td>
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => handleEdit(entry)}
                        className="inline-flex items-center justify-center rounded-full bg-white/10 p-2 text-sm text-white transition hover:bg-white/20"
                        title="Edit entry"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    </td>
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(entry.id)}
                        className="inline-flex items-center justify-center rounded-full bg-red-500/20 p-2 text-sm text-red-100 transition hover:bg-red-500/40"
                        title="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredEntries.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-8 text-center text-sm font-medium text-white/60"
                    >
                      No caravan entries match the current search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}
