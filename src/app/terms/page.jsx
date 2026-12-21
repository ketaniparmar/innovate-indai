export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#010810] text-white p-12 lg:p-24">
      <h1 className="text-4xl font-black uppercase tracking-tighter mb-8 border-b border-white/10 pb-4">
        Terms and Conditions
      </h1>
      <div className="max-w-4xl space-y-6 text-white/70 leading-relaxed">
        <section>
          <h2 className="text-white font-bold uppercase text-sm tracking-widest mb-2">1. Nature of Service</h2>
          <p>Innovate India (hospitalprojectconsultancy.com) provides a SaaS platform for hospital project feasibility and financial modeling. The services are digital in nature and provided "as-is" based on current NABH guidelines.</p>
        </section>
        <section>
          <h2 className="text-white font-bold uppercase text-sm tracking-widest mb-2">2. Intellectual Property</h2>
          <p>The proprietary algorithms, feasibility engines, and generated report formats remain the sole intellectual property of Innovate India, Surat.</p>
        </section>
        {/* Additional clauses as per strategy above */}
      </div>
    </main>
  );
}