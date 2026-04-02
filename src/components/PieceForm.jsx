import { useEffect, useState } from "react";

function PieceForm({
  workers,
  selectedWorkerId,
  onSelectedWorkerChange,
  workDate,
  onWorkDateChange,
  maleRate,
  defaultMaleRate,
  femaleRate,
  onMaleRateChange,
  onAddEntry,
  onFinalizeDay,
  onEditCompletedDay,
  onResetAll,
}) {
  const [units, setUnits] = useState("");
  const [error, setError] = useState("");

  const selectedWorker = workers.find((worker) => worker.id === selectedWorkerId) ?? null;
  const isFemaleWorker = selectedWorker?.gender === "female";
  const entryLabel = isFemaleWorker ? "Work Day" : "Pieces";
  const hasOpenMaleDay =
    selectedWorker?.gender === "male" &&
    selectedWorker.entries.some((entry) => entry.date === workDate && !entry.completed);
  const hasCompletedMaleDay =
    selectedWorker?.gender === "male" &&
    selectedWorker.entries.some((entry) => entry.date === workDate && entry.completed);

  useEffect(() => {
    if (workers.length === 0) {
      onSelectedWorkerChange("");
      return;
    }

    const workerStillExists = workers.some((worker) => worker.id === selectedWorkerId);

    if (!workerStillExists) {
      onSelectedWorkerChange(workers[0].id);
    }
  }, [onSelectedWorkerChange, selectedWorkerId, workers]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const result = onAddEntry(selectedWorkerId, units, workDate);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setUnits("");
    setError("");
  };

  const handleFinalize = () => {
    const result = onFinalizeDay(selectedWorkerId, workDate);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setUnits("");
    setError("");
  };

  const handleEditCompletedDay = () => {
    const result = onEditCompletedDay(selectedWorkerId, workDate);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setError("");
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
            Step 2
          </p>
          <h2 className="text-xl font-semibold text-white">Add Daily Work</h2>
          <p className="mt-1 text-sm text-slate-400">
            Choose worker, choose date, then save the work.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-200 transition duration-200 hover:scale-[1.02] hover:bg-rose-400/20"
        >
          Clear All Data
        </button>
      </div>

      {selectedWorker ? (
        <div className="mb-5 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
          <p className="text-sm font-medium text-cyan-100">Selected Worker</p>
          <p className="mt-1 text-lg font-semibold text-white">{selectedWorker.name}</p>
          <p className="mt-1 text-sm text-cyan-50">
            {isFemaleWorker
              ? "Female worker: only date is needed."
              : "Male worker: add pieces, then finish the day."}
          </p>
        </div>
      ) : null}

      <form className="grid gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Choose Worker</span>
            <select
              value={selectedWorkerId}
              onChange={(event) => {
                onSelectedWorkerChange(event.target.value);
                if (error) {
                  setError("");
                }
              }}
              disabled={workers.length === 0}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none transition duration-200 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {workers.length === 0 ? (
                <option value="">No workers available</option>
              ) : (
                workers.map((worker) => (
                  <option key={worker.id} value={worker.id}>
                    {worker.name}
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Date</span>
            <input
              type="date"
              value={workDate}
              onChange={(event) => {
                onWorkDateChange(event.target.value);
                if (error) {
                  setError("");
                }
              }}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none transition duration-200 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/20"
            />
          </label>
        </div>

        <div className={`grid gap-4 ${isFemaleWorker ? "md:grid-cols-1" : "md:grid-cols-2"}`}>
          {!isFemaleWorker ? (
            <>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Pieces</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={units}
                  onChange={(event) => {
                    setUnits(event.target.value);
                    if (error) {
                      setError("");
                    }
                  }}
                  placeholder="Enter pieces"
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/20"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Rate Per Piece</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={maleRate}
                  onChange={(event) => onMaleRateChange(Number(event.target.value) || 0)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none transition duration-200 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/20"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Normal rate: {defaultMaleRate} per piece.
                </p>
                {hasOpenMaleDay ? (
                  <p className="mt-2 text-xs text-amber-300">
                    Work for this date is still open. You can add more pieces.
                  </p>
                ) : null}
                {hasCompletedMaleDay ? (
                  <p className="mt-2 text-xs text-cyan-300">
                    This date is already finished. Press edit if you want to change it.
                  </p>
                ) : null}
              </label>
            </>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
              <p className="text-sm font-medium text-slate-300">Female Daily Salary</p>
              <p className="mt-2 text-2xl font-semibold text-cyan-300">{femaleRate}</p>
              <p className="mt-2 text-xs text-slate-500">
                No piece entry needed. One saved day gives salary {femaleRate}.
              </p>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={workers.length === 0}
          className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-slate-100 px-5 py-3 text-base font-medium text-slate-950 transition duration-200 hover:scale-[1.02] hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isFemaleWorker ? "Save Day Work" : "Add Pieces"}
        </button>

        {!isFemaleWorker ? (
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleFinalize}
              disabled={!hasOpenMaleDay}
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-5 py-3 font-medium text-cyan-100 transition duration-200 hover:scale-[1.02] hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Finish Today&apos;s Work
            </button>
            <button
              type="button"
              onClick={handleEditCompletedDay}
              disabled={!hasCompletedMaleDay}
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium text-white transition duration-200 hover:scale-[1.02] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Edit Finished Day
            </button>
          </div>
        ) : null}

        {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p> : null}
      </form>
    </section>
  );
}

export default PieceForm;
