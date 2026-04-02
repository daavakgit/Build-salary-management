import { useEffect, useMemo, useState } from "react";
import PieceForm from "./components/PieceForm";
import WorkerForm from "./components/WorkerForm";
import WorkerTable from "./components/WorkerTable";

const STORAGE_KEY = "worker-salary-management";
const DEFAULT_MALE_RATE = 3.5;
const FEMALE_RATE = 380;

const generateWorkerId = () =>
  globalThis.crypto?.randomUUID?.() ?? `worker-${Date.now()}-${Math.random()}`;

const createWorker = (name, gender) => ({
  id: generateWorkerId(),
  name,
  gender,
  entries: [],
});

const normalizeEntry = (entry) => {
  if (Number.isFinite(Number(entry)) && Number(entry) > 0) {
    return {
      date: "",
      units: Number(entry),
      completed: true,
    };
  }

  if (typeof entry !== "object" || entry === null) {
    return null;
  }

  const normalizedUnits =
    Number.isFinite(Number(entry.units)) && Number(entry.units) > 0
      ? Number(entry.units)
      : 1;

  return {
    date: typeof entry.date === "string" ? entry.date : "",
    units: normalizedUnits,
    completed: typeof entry.completed === "boolean" ? entry.completed : true,
  };
};

const normalizeWorkers = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((worker) => typeof worker?.name === "string")
    .map((worker) => ({
      id: worker.id || generateWorkerId(),
      name: worker.name.trim(),
      gender: worker.gender === "female" ? "female" : "male",
      entries: Array.isArray(worker.entries)
        ? worker.entries.map(normalizeEntry).filter(Boolean)
        : [],
    }))
    .filter((worker) => worker.name);
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function App() {
  const [workers, setWorkers] = useState([]);
  const [maleRate, setMaleRate] = useState(DEFAULT_MALE_RATE);
  const [selectedWorkerId, setSelectedWorkerId] = useState("");
  const [selectedWorkDate, setSelectedWorkDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );

  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return;
    }

    try {
      const parsed = JSON.parse(savedData);

      setWorkers(normalizeWorkers(parsed.workers));

      if (typeof parsed.maleRate === "number" && !Number.isNaN(parsed.maleRate)) {
        setMaleRate(parsed.maleRate);
      } else if (typeof parsed.rate === "number" && !Number.isNaN(parsed.rate)) {
        setMaleRate(parsed.rate);
      }
    } catch (error) {
      console.error("Failed to load app data from localStorage.", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        workers,
        maleRate,
      }),
    );
  }, [workers, maleRate]);

  const dashboardRows = useMemo(
    () =>
      workers.map((worker) => {
        const completedEntries =
          worker.gender === "female"
            ? worker.entries
            : worker.entries.filter((entry) => entry.completed);
        const openEntries =
          worker.gender === "female"
            ? []
            : worker.entries.filter((entry) => !entry.completed);
        const totalUnits = completedEntries.reduce((sum, entry) => sum + entry.units, 0);
        const totalDays =
          worker.gender === "female"
            ? completedEntries.length
            : new Set(completedEntries.map((entry) => entry.date)).size;
        const openUnits = openEntries.reduce((sum, entry) => sum + entry.units, 0);
        const openDates = [...new Set(openEntries.map((entry) => entry.date))].filter(Boolean);
        const completedDates = [...new Set(completedEntries.map((entry) => entry.date))].filter(
          Boolean,
        );
        const rate = worker.gender === "female" ? FEMALE_RATE : maleRate;
        const salary =
          worker.gender === "female" ? totalDays * rate : totalUnits * rate;

        return {
          id: worker.id,
          name: worker.name,
          gender: worker.gender,
          totalUnits,
          totalDays,
          openUnits,
          openDays: openDates.length,
          latestOpenDate: openDates.at(-1) ?? "",
          latestCompletedDate: completedDates.at(-1) ?? "",
          rate,
          salary,
          entries: worker.entries,
        };
      }),
    [maleRate, workers],
  );

  const totalWorkers = workers.length;
  const maleWorkers = workers.filter((worker) => worker.gender === "male").length;
  const femaleWorkers = workers.filter((worker) => worker.gender === "female").length;
  const maleRows = dashboardRows.filter((worker) => worker.gender === "male");
  const femaleRows = dashboardRows.filter((worker) => worker.gender === "female");
  const grandUnits = dashboardRows.reduce((sum, worker) => sum + worker.totalUnits, 0);
  const grandDays = dashboardRows.reduce((sum, worker) => sum + worker.totalDays, 0);
  const pendingMaleUnits = dashboardRows.reduce((sum, worker) => sum + worker.openUnits, 0);
  const grandSalary = dashboardRows.reduce((sum, worker) => sum + worker.salary, 0);

  const handleAddWorker = (name, gender) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return { ok: false, message: "Worker name is required." };
    }

    const exists = workers.some(
      (worker) => worker.name.toLowerCase() === trimmedName.toLowerCase(),
    );

    if (exists) {
      return { ok: false, message: "This worker already exists." };
    }

    const newWorker = createWorker(trimmedName, gender);

    setWorkers((currentWorkers) => [...currentWorkers, newWorker]);
    setSelectedWorkerId(newWorker.id);
    return { ok: true, message: "" };
  };

  const handleDeleteWorker = (workerId) => {
    setWorkers((currentWorkers) =>
      currentWorkers.filter((worker) => worker.id !== workerId),
    );

    if (selectedWorkerId === workerId) {
      const remainingWorkers = workers.filter((worker) => worker.id !== workerId);
      setSelectedWorkerId(remainingWorkers[0]?.id ?? "");
    }
  };

  const handleAddEntry = (workerId, units, workDate) => {
    if (!workerId) {
      return { ok: false, message: "Select a worker first." };
    }

    if (!workDate) {
      return { ok: false, message: "Select a work date." };
    }

    const worker = workers.find((item) => item.id === workerId);

    if (!worker) {
      return { ok: false, message: "Selected worker was not found." };
    }

    const parsedUnits = worker.gender === "female" ? 1 : Number(units);
    const existingEntry = worker.entries.find((entry) => entry.date === workDate);

    if (worker.gender === "male" && (!Number.isFinite(parsedUnits) || parsedUnits <= 0)) {
      return { ok: false, message: "Enter a valid piece count." };
    }

    if (worker.gender === "male" && existingEntry?.completed) {
      return {
        ok: false,
        message: "This day is already completed. Choose a new date to add more pieces.",
      };
    }

    if (
      worker.gender === "female" &&
      existingEntry
    ) {
      return { ok: false, message: "This female worker already has work added for that day." };
    }

    setWorkers((currentWorkers) =>
      currentWorkers.map((currentWorker) =>
        currentWorker.id !== workerId
          ? currentWorker
          : worker.gender === "female"
            ? {
                ...currentWorker,
                entries: [
                  ...currentWorker.entries,
                  { date: workDate, units: parsedUnits, completed: true },
                ],
              }
            : {
                ...currentWorker,
                entries: [
                  ...currentWorker.entries,
                  { date: workDate, units: parsedUnits, completed: false },
                ],
              },
      ),
    );

    return { ok: true, message: "" };
  };

  const handleFinalizeDay = (workerId, workDate) => {
    if (!workerId || !workDate) {
      return { ok: false, message: "Select a worker and work date first." };
    }

    const worker = workers.find((item) => item.id === workerId);

    if (!worker || worker.gender !== "male") {
      return { ok: false, message: "Only male worker days need final completion." };
    }

    const entry = worker.entries.find((item) => item.date === workDate);

    if (!entry) {
      return { ok: false, message: "Add pieces for this date before final completion." };
    }

    if (entry.completed) {
      return { ok: false, message: "This day is already completed." };
    }

    setWorkers((currentWorkers) =>
      currentWorkers.map((currentWorker) =>
        currentWorker.id === workerId
          ? {
              ...currentWorker,
              entries: currentWorker.entries.map((currentEntry) =>
                currentEntry.date === workDate
                  ? { ...currentEntry, completed: true }
                  : currentEntry,
              ),
            }
          : currentWorker,
      ),
    );

    return { ok: true, message: "" };
  };

  const handleEditCompletedDay = (workerId, workDate) => {
    if (!workerId || !workDate) {
      return { ok: false, message: "Select a worker and work date first." };
    }

    const worker = workers.find((item) => item.id === workerId);

    if (!worker || worker.gender !== "male") {
      return { ok: false, message: "Only male worker days can be edited here." };
    }

    const entry = worker.entries.find((item) => item.date === workDate);

    if (!entry) {
      return { ok: false, message: "No saved work found for that date." };
    }

    if (!entry.completed) {
      return { ok: false, message: "This day is already open for editing." };
    }

    setWorkers((currentWorkers) =>
      currentWorkers.map((currentWorker) =>
        currentWorker.id === workerId
          ? {
              ...currentWorker,
              entries: currentWorker.entries.map((currentEntry) =>
                currentEntry.date === workDate
                  ? { ...currentEntry, completed: false }
                  : currentEntry,
              ),
            }
          : currentWorker,
      ),
    );

    return { ok: true, message: "" };
  };

  const handleResetAll = () => {
    setWorkers([]);
    setMaleRate(DEFAULT_MALE_RATE);
    setSelectedWorkerId("");
    setSelectedWorkDate(new Date().toISOString().split("T")[0]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleStartEditFromTable = (workerId, workDate) => {
    setSelectedWorkerId(workerId);
    setSelectedWorkDate(workDate || new Date().toISOString().split("T")[0]);
  };

  return (
    <main className="min-h-screen bg-hero-grid px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-cyan-200">
                Worker Salary Management System
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Easy daily salary entry for workers.
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
                Add worker name, enter daily work, and see salary clearly on one screen.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-md">
                <p className="text-sm text-slate-400">Total Workers</p>
                <p className="mt-2 text-2xl font-semibold text-white">{totalWorkers}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-md">
                <p className="text-sm text-slate-400">Male / Female</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {maleWorkers} / {femaleWorkers}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-md">
                <p className="text-sm text-slate-400">Done Work</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {grandUnits} / {grandDays}
                </p>
                <p className="mt-2 text-xs text-slate-500">Pieces / days</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-md">
                <p className="text-sm text-slate-400">Total Salary</p>
                <p className="mt-2 text-2xl font-semibold text-cyan-300">
                  {currencyFormatter.format(grandSalary)}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Male pending pieces: {pendingMaleUnits}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
          <div className="grid gap-6">
            <WorkerForm onAddWorker={handleAddWorker} />
            <PieceForm
              workers={workers}
              selectedWorkerId={selectedWorkerId}
              onSelectedWorkerChange={setSelectedWorkerId}
              workDate={selectedWorkDate}
              onWorkDateChange={setSelectedWorkDate}
              maleRate={maleRate}
              defaultMaleRate={DEFAULT_MALE_RATE}
              femaleRate={FEMALE_RATE}
              onMaleRateChange={setMaleRate}
              onAddEntry={handleAddEntry}
              onFinalizeDay={handleFinalizeDay}
              onEditCompletedDay={handleEditCompletedDay}
              onResetAll={handleResetAll}
            />
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">Today And Recent Work</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Simple list of saved work entries.
                </p>
              </div>
              <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-200">
                Auto-saved
              </div>
            </div>

            <div className="space-y-3">
              {workers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/20 p-5 text-sm text-slate-400">
                  Add a worker and piece entries to see activity here.
                </div>
              ) : (
                workers.map((worker) => (
                  <div
                    key={worker.id}
                    className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 transition duration-200 hover:border-cyan-400/30 hover:bg-slate-900/60"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-white">{worker.name}</p>
                        <p className="mt-1 text-sm text-slate-400">
                          {worker.gender === "female" ? "Female worker" : "Male worker"} |{" "}
                          {worker.entries.length} saved item
                          {worker.entries.length === 1 ? "" : "s"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteWorker(worker.id)}
                        className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition duration-200 hover:scale-105 hover:bg-rose-400/20"
                      >
                        Delete
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {worker.entries.length === 0 ? (
                        <span className="text-sm text-slate-500">No work saved yet.</span>
                      ) : (
                        worker.entries.map((entry, index) => (
                          <span
                            key={`${worker.id}-${index}-${entry.date}-${entry.units}`}
                            className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200"
                          >
                            {entry.date || "No date"} |{" "}
                            {worker.gender === "female"
                              ? "Day saved"
                              : `${entry.units} pieces ${entry.completed ? "(done)" : "(open)"}`}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <WorkerTable
            title="Male Workers"
            description="Male workers piece work and salary."
            workerType="male"
            rows={maleRows}
            currencyFormatter={currencyFormatter}
            onEditWorkerDay={handleStartEditFromTable}
            onDeleteWorker={handleDeleteWorker}
          />
          <WorkerTable
            title="Female Workers"
            description="Female workers day work and salary."
            workerType="female"
            rows={femaleRows}
            currencyFormatter={currencyFormatter}
            onEditWorkerDay={handleStartEditFromTable}
            onDeleteWorker={handleDeleteWorker}
          />
        </section>
      </div>
    </main>
  );
}

export default App;
