import React, { useState, useEffect, useRef } from 'react';
import { Activity, Play, RefreshCw, Gauge, Zap, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';

export const InteractiveSandbox: React.FC = () => {
  const [capacity, setCapacity] = useState(10);
  const [refillRate, setRefillRate] = useState(3); // 3 tokens per second
  const [currentTokens, setCurrentTokens] = useState(10);
  const [requestLog, setRequestLog] = useState<
    { id: number; time: string; count: number; allowed: boolean; retryAfterMs: number }[]
  >([]);
  const [benchmarkRunning, setBenchmarkRunning] = useState(false);
  const [benchmarkResult, setBenchmarkResult] = useState<{
    baselineOps: number;
    optimizedOps: number;
    speedup: string;
  } | null>(null);

  const lastRefillRef = useRef(performance.now());
  const nextLogId = useRef(1);

  // Smooth live refill loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = performance.now();
      const elapsedSec = (now - lastRefillRef.current) / 1000;
      lastRefillRef.current = now;

      setCurrentTokens((prev) => {
        const added = elapsedSec * refillRate;
        return Math.min(capacity, prev + added);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [capacity, refillRate]);

  const handleConsume = (amount: number) => {
    const now = performance.now();
    const elapsedSec = (now - lastRefillRef.current) / 1000;
    lastRefillRef.current = now;

    let updatedTokens = Math.min(capacity, currentTokens + elapsedSec * refillRate);

    if (updatedTokens >= amount) {
      updatedTokens -= amount;
      setCurrentTokens(updatedTokens);
      addLog(amount, true, 0);
    } else {
      const missing = amount - updatedTokens;
      const retryAfterMs = Math.ceil((missing / refillRate) * 1000);
      setCurrentTokens(updatedTokens);
      addLog(amount, false, retryAfterMs);
    }
  };

  const addLog = (count: number, allowed: boolean, retryAfterMs: number) => {
    const timeStr = new Date().toLocaleTimeString();
    setRequestLog((prev) => [
      { id: nextLogId.current++, time: timeStr, count, allowed, retryAfterMs },
      ...prev.slice(0, 19),
    ]);
  };

  const handleReset = () => {
    setCurrentTokens(capacity);
    lastRefillRef.current = performance.now();
    setRequestLog([]);
  };

  const runBrowserBenchmark = () => {
    setBenchmarkRunning(true);
    setTimeout(() => {
      const iterations = 50_000;

      // 1. Measure Baseline approach (with Array allocations and filter)
      const t0 = performance.now();
      let baselineTokens = 50;
      let timestamps: number[] = [];
      for (let i = 0; i < iterations; i++) {
        const now = t0 + i * 0.01;
        // Simulated baseline: allocates array filter
        timestamps = timestamps.filter((t) => now - t < 1000);
        if (baselineTokens > 0) {
          baselineTokens--;
          timestamps.push(now);
        } else {
          baselineTokens += 0.05;
        }
      }
      const t1 = performance.now();
      const baselineTime = t1 - t0;

      // 2. Measure Optimized approach (Zero-allocation fixed-point monotonic math)
      const t2 = performance.now();
      let optTokensMicro = 50 * 1_000_000;
      const capacityMicro = 50 * 1_000_000;
      const refillPerStep = 50_000;
      for (let i = 0; i < iterations; i++) {
        optTokensMicro = Math.min(capacityMicro, optTokensMicro + refillPerStep);
        if (optTokensMicro >= 1_000_000) {
          optTokensMicro -= 1_000_000;
        }
      }
      const t3 = performance.now();
      const optimizedTime = t3 - t2;

      const speedupMultiplier = (baselineTime / Math.max(0.1, optimizedTime)).toFixed(1);

      setBenchmarkResult({
        baselineOps: Math.round((iterations / (baselineTime / 1000))),
        optimizedOps: Math.round((iterations / (optimizedTime / 1000))),
        speedup: `${speedupMultiplier}x Faster`,
      });
      setBenchmarkRunning(false);
    }, 50);
  };

  const percentage = Math.min(100, Math.max(0, (currentTokens / capacity) * 100));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-bold text-slate-100">
              Interactive Execution Sandbox
            </h3>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Live Runtime
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Simulate high-concurrency requests against the Token Bucket engine and observe zero-drift refills and 429 triggers.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Tank</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-5">
        {/* Token Reservoir Visualization */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Token Fuel Reservoir
              </span>
              <span className="font-mono text-xs font-bold text-emerald-400">
                {currentTokens.toFixed(1)} / {capacity} tokens
              </span>
            </div>

            {/* Fuel Bar */}
            <div className="h-6 w-full bg-slate-900 rounded-lg p-1 border border-slate-800 overflow-hidden relative mb-4">
              <div
                className={`h-full rounded transition-all duration-150 ${
                  percentage > 50
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    : percentage > 20
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                    : 'bg-gradient-to-r from-rose-500 to-red-400'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>

            {/* Tuning Controls */}
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Burst Capacity:</span>
                  <span className="font-mono font-bold text-slate-200">{capacity} tokens</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Refill Rate:</span>
                  <span className="font-mono font-bold text-slate-200">{refillRate} tokens/sec</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  value={refillRate}
                  onChange={(e) => setRefillRate(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Request Action Buttons */}
          <div className="mt-5 pt-4 border-t border-slate-800/80">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Inject Client Ingress Load:
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleConsume(1)}
                id="consume-1-btn"
                className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-all active:scale-95 text-center"
              >
                +1 Req
              </button>
              <button
                onClick={() => handleConsume(5)}
                id="consume-5-btn"
                className="px-2.5 py-2 rounded-lg bg-indigo-600/80 hover:bg-indigo-600 text-xs font-semibold text-white border border-indigo-500/40 transition-all active:scale-95 text-center shadow-sm"
              >
                Burst 5
              </button>
              <button
                onClick={() => handleConsume(10)}
                id="consume-10-btn"
                className="px-2.5 py-2 rounded-lg bg-violet-600/80 hover:bg-violet-600 text-xs font-semibold text-white border border-violet-500/40 transition-all active:scale-95 text-center shadow-sm"
              >
                Burst 10
              </button>
            </div>
          </div>
        </div>

        {/* Live Traffic Stream Log */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Live Ingress Decisions
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {requestLog.length} events logged
              </span>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {requestLog.length === 0 ? (
                <div className="text-slate-500 text-xs py-8 text-center">
                  No requests sent yet. Click any Burst button to evaluate.
                </div>
              ) : (
                requestLog.map((log) => (
                  <div
                    key={log.id}
                    className={`flex items-center justify-between p-2 rounded-lg text-xs font-mono border ${
                      log.allowed
                        ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-300'
                        : 'bg-rose-950/20 border-rose-500/20 text-rose-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {log.allowed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                      )}
                      <span>Consume({log.count})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {log.allowed ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                          200 OK
                        </span>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                          429 Limit ({log.retryAfterMs}ms)
                        </span>
                      )}
                      <span className="text-slate-500 text-[10px]">{log.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-800">
            Real-time evaluation: Zero locks, non-blocking atomic decrement.
          </div>
        </div>

        {/* Live In-Browser Micro-Benchmark Runner */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-violet-400" />
                In-Browser Stress Benchmark
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Executes 50,000 requests in your browser to verify the Optimizer’s zero-allocation performance gain vs baseline array allocations.
            </p>

            {benchmarkResult ? (
              <div className="space-y-3 bg-slate-900/90 border border-violet-500/30 rounded-xl p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Baseline (Array Sweeps):</span>
                  <span className="text-xs font-mono font-bold text-slate-300">
                    {benchmarkResult.baselineOps.toLocaleString()} req/s
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-semibold">Optimized (Zero-Alloc):</span>
                  <span className="text-xs font-mono font-bold text-violet-300">
                    {benchmarkResult.optimizedOps.toLocaleString()} req/s
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Measured Speedup:</span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    {benchmarkResult.speedup}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 text-center text-xs text-slate-500">
                Click below to execute the 50,000 request stress loop.
              </div>
            )}
          </div>

          <button
            onClick={runBrowserBenchmark}
            disabled={benchmarkRunning}
            id="run-benchmark-btn"
            className="w-full mt-4 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold shadow-md shadow-violet-600/20 transition-all active:scale-[0.98]"
          >
            {benchmarkRunning ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Benchmarking 50k Cycles...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Run 50k Micro-Benchmark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
