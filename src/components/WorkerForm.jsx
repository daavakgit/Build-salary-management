import { useState } from "react";

function WorkerForm({ onAddWorker }) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("male");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const result = onAddWorker(name, gender);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setName("");
    setGender("male");
    setError("");
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
      <div className="mb-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
          Step 1
        </p>
        <h2 className="text-xl font-semibold text-white">Add Worker</h2>
        <p className="mt-1 text-sm text-slate-400">
          First, add the worker name and choose male or female.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) {
                  setError("");
                }
              }}
              placeholder="Enter worker name"
              className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/20"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Type</span>
            <select
              value={gender}
              onChange={(event) => {
                setGender(event.target.value);
                if (error) {
                  setError("");
                }
              }}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none transition duration-200 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/20"
            >
              <option value="male">Male Worker</option>
              <option value="female">Female Worker</option>
            </select>
          </label>
        </div>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-cyan-400 px-5 py-3 font-medium text-slate-950 transition duration-200 hover:scale-[1.02] hover:bg-cyan-300"
        >
          Save Worker
        </button>
      </form>
    </section>
  );
}

export default WorkerForm;
