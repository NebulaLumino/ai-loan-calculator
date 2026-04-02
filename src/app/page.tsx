"use client";
import { useState } from "react";

const LOAN_TYPES = ["Conventional Mortgage", "FHA Loan", "VA Loan", "USDA Loan", "Jumbo Loan", "Auto Loan", "Personal Loan", "Student Loan", "Other"];

export default function LoanCalculatorPage() {
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [term, setTerm] = useState("30");
  const [downPayment, setDownPayment] = useState("");
  const [loanType, setLoanType] = useState("");
  const [extraPayments, setExtraPayments] = useState("");
  const [propertyTax, setPropertyTax] = useState("");
  const [insurance, setInsurance] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanAmount || !interestRate) return;
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loanAmount, interestRate, term, downPayment, loanType, extraPayments, propertyTax, insurance }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data.result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="border-b border-rose-500/20 bg-black/20">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center text-xl">🏦</div>
            <h1 className="text-3xl font-bold tracking-tight">AI Loan & Mortgage Calculator</h1>
          </div>
          <p className="text-gray-400 text-sm">Compare loan options, generate amortization schedules, and analyze total interest costs.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleSubmit} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Loan Amount ($)</label>
              <input type="number" value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} placeholder="e.g. 400000" required className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Interest Rate (%)</label>
                <input type="number" step="0.01" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} placeholder="e.g. 6.5" required className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Term (Years)</label>
                <select value={term} onChange={(e) => setTerm(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm">
                  <option value="10">10</option>
                  <option value="15">15</option>
                  <option value="20">20</option>
                  <option value="25">25</option>
                  <option value="30">30</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Down Payment ($)</label>
              <input type="number" value={downPayment} onChange={(e) => setDownPayment(e.target.value)} placeholder="e.g. 80000" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Loan Type</label>
              <select value={loanType} onChange={(e) => setLoanType(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm">
                <option value="">Select type</option>
                {LOAN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Extra Payments ($)</label>
                <input type="number" value={extraPayments} onChange={(e) => setExtraPayments(e.target.value)} placeholder="e.g. 200" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Insurance ($/mo)</label>
                <input type="number" value={insurance} onChange={(e) => setInsurance(e.target.value)} placeholder="e.g. 150" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Property Tax ($/mo)</label>
              <input type="number" value={propertyTax} onChange={(e) => setPropertyTax(e.target.value)} placeholder="e.g. 300" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm" />
            </div>
            <button type="submit" disabled={loading || !loanAmount || !interestRate} className="w-full bg-rose-600 hover:bg-rose-500 disabled:bg-rose-800 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-6 rounded-xl transition-all duration-200 text-sm flex items-center justify-center gap-2">
              {loading ? <><span className="animate-spin">⚙️</span>Analyzing Loan...</> : "🏦 Analyze Loan Options"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          {loading && (
            <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-12 flex flex-col items-center justify-center text-gray-400">
              <div className="text-5xl mb-4 animate-pulse">🏦</div>
              <p className="text-lg font-medium">Analyzing your loan...</p>
            </div>
          )}
          {error && (
            <div className="bg-red-900/20 border border-red-800 rounded-2xl p-6 text-red-300 text-sm"><strong>Error:</strong> {error}</div>
          )}
          {result && !loading && (
            <div className="bg-gray-900/60 border border-rose-500/30 rounded-2xl p-6 lg:p-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-rose-300">📋 Loan Analysis Report</h2>
                <span className="text-xs text-gray-500">{loanType || "Loan"} · {term}yr @ {interestRate}%</span>
              </div>
              <div className="prose prose-invert prose-sm max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">{result}</div>
            </div>
          )}
          {!result && !loading && !error && (
            <div className="bg-gray-900/40 border border-dashed border-gray-700 rounded-2xl p-12 flex flex-col items-center justify-center text-gray-500">
              <div className="text-5xl mb-4">📊</div>
              <p className="text-lg">Enter loan details</p>
              <p className="text-sm mt-1">Your amortization and comparison report will appear here</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
