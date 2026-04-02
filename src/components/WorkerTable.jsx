function WorkerTable({
  title,
  description,
  workerType,
  rows,
  currencyFormatter,
  onEditWorkerDay,
  onDeleteWorker,
}) {
  const isMaleTable = workerType === "male";

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/20 p-8 text-center text-sm text-slate-400">
          No {isMaleTable ? "male" : "female"} worker data yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/20">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-left">
              <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
                <tr>
                  <th className="px-4 py-4 font-medium">Name</th>
                  <th className="px-4 py-4 font-medium">Worked Days</th>
                  <th className="px-4 py-4 font-medium">
                    {isMaleTable ? "Done Pieces" : "Done Days"}
                  </th>
                  {isMaleTable ? (
                    <th className="px-4 py-4 font-medium">Open Pieces</th>
                  ) : null}
                  <th className="px-4 py-4 font-medium">Rate</th>
                  <th className="px-4 py-4 font-medium">Salary</th>
                  <th className="px-4 py-4 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((worker) => (
                  <tr
                    key={worker.id}
                    className="transition duration-200 hover:bg-white/5"
                  >
                    <td className="px-4 py-4 font-medium text-white">{worker.name}</td>
                    <td className="px-4 py-4 text-slate-200">{worker.totalDays}</td>
                    <td className="px-4 py-4 text-slate-200">
                      {isMaleTable ? `${worker.totalUnits} pieces` : `${worker.totalDays} days`}
                    </td>
                    {isMaleTable ? (
                      <td className="px-4 py-4 text-amber-300">
                        {worker.openUnits > 0 ? `${worker.openUnits} pieces` : "-"}
                      </td>
                    ) : null}
                    <td className="px-4 py-4 text-slate-300">{worker.rate}</td>
                    <td className="px-4 py-4 text-cyan-300">
                      {currencyFormatter.format(worker.salary)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {isMaleTable ? (
                          <button
                            type="button"
                            onClick={() =>
                              onEditWorkerDay(
                                worker.id,
                                worker.latestOpenDate || worker.latestCompletedDate,
                              )
                            }
                            disabled={!worker.latestOpenDate && !worker.latestCompletedDate}
                            className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-100 transition duration-200 hover:scale-105 hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Open
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onDeleteWorker(worker.id)}
                          className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition duration-200 hover:scale-105 hover:bg-rose-400/20"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export default WorkerTable;
