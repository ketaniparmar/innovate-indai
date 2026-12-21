// src/components/hero/FeasibilityHook.jsx
export default function FeasibilityHook() {
  return (
    <div className="bg-[#010810] py-24 px-6 border-b border-white/5">
      <h1 className="text-white text-5xl font-black mb-6 tracking-tighter uppercase">
        Calculate your hospital cost <span className="text-[#D4AF37]">in 30 seconds.</span>
      </h1>
      <div className="max-w-4xl bg-[#051626] p-4 rounded-2xl border border-[#D4AF37]/20 flex flex-col md:flex-row gap-4">
        <input className="bg-transparent border-b border-white/20 p-4 text-white flex-1 outline-none" placeholder="Beds (e.g. 100)" type="number" />
        <input className="bg-transparent border-b border-white/20 p-4 text-white flex-1 outline-none" placeholder="City (e.g. Surat)" type="text" />
        <button className="bg-[#D4AF37] text-black font-black px-12 py-4 rounded-xl hover:scale-105 transition-all uppercase tracking-widest">
          Start Analysis
        </button>
      </div>
      <div className="mt-8 flex gap-8 opacity-50 text-[10px] font-bold text-white uppercase tracking-[0.2em]">
        <span>✓ NABH COMPLIANT</span>
        <span>✓ BANK-READY DATA</span>
        <span>✓ ₹100CR+ MODELED</span>
      </div>
    </div>
  );
}