export default function RefundPage() {
  return (
    <main className="min-h-screen bg-[#010810] text-white p-12 lg:p-24">
      <h1 className="text-4xl font-black uppercase tracking-tighter mb-8 border-b border-white/10 pb-4">
        Refund & Cancellation
      </h1>
      <div className="max-w-4xl space-y-6 text-white/70 leading-relaxed">
        <section>
          <h2 className="text-white font-bold uppercase text-sm tracking-widest mb-2">Digital Product Policy</h2>
          <p>Due to the immediate delivery of digital hospital feasibility data and financial insights, Innovate India does not offer refunds once a project has been upgraded to "PRO" status and the data is revealed.</p>
        </section>
        <section>
          <h2 className="text-white font-bold uppercase text-sm tracking-widest mb-2">Duplicate Transactions</h2>
          <p>In the event of a technical glitch leading to multiple charges for the same project, the duplicate amount will be refunded to the original payment method within 7 working days.</p>
        </section>
      </div>
    </main>
  );
}