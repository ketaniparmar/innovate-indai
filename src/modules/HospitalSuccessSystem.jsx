// pages/HospitalSuccessSystem.jsx

import HeroSection from '../components/HeroSection';
import ServiceCategory from '../components/ServiceCategory';
import ProcessTimeline from '../components/ProcessTimeline';
import ReadinessSimulator from '../components/ReadinessSimulator'; // The widget above
import TestimonialCarousel from '../components/TestimonialCarousel';
import StickyCTA from '../components/StickyCTA';

export default function HospitalSuccessSystem() {
  return (
    <div className="bg-slate-900 text-slate-50">
      
      {/* 1. The Outcome-Driven Hero */}
      <HeroSection 
        headline="Build a NABH-Ready, PMJAY-Empanelled & Revenue-Optimized Hospital"
        subheadline="From blueprint to billing. We combine expert consulting with powerful software to accelerate your approvals and maximize bed occupancy."
        primaryCTA={{ text: "Start Your Project", link: "https://app.hospitalprojectconsultancy.com/onboarding" }}
        secondaryCTA={{ text: "Check Compliance Score", anchor: "#simulator" }}
      />

      {/* 2. The Interactive Hook (Placed high to grab attention) */}
      <section id="simulator" className="py-16">
        <ReadinessSimulator />
      </section>

      {/* 3. The 4-Pillar Service Breakdown */}
      <section className="py-20 grid grid-cols-1 md:grid-cols-2 gap-8 container mx-auto">
        <ServiceCategory 
          icon="🏗️" 
          title="Hospital Setup & Planning" 
          items={['Feasibility & DPR', 'Medical Planning', 'NABH Architectural Layout']} 
        />
        <ServiceCategory 
          icon="✅" 
          title="Compliance & Accreditation" 
          items={['NABH Preparation', 'Fire/Pollution NOCs', 'SOP Vault Integration']} 
        />
        <ServiceCategory 
          icon="💰" 
          title="Empanelment & Revenue Engine" 
          highlight={true} // Adds a glowing border/badge "Most Demanded"
          items={['PMJAY / MA Vatsalya', 'ESIC / CGHS Tariffs', 'TPA / Insurance Desk Setup']} 
        />
        <ServiceCategory 
          icon="📈" 
          title="Operations & Growth" 
          items={['Digital HMS Deployment', 'HR & Staffing Matrix', 'Patient Acquisition Systems']} 
        />
      </section>

      {/* 4. Visual Lifecycle Timeline */}
      <ProcessTimeline 
        steps={[
          { title: "Plan", desc: "Data-driven DPR" },
          { title: "Design", desc: "NABH Compliant Layouts" },
          { title: "Build", desc: "Infrastructure Execution" },
          { title: "Approve", desc: "Licensing & NOCs" },
          { title: "Launch", desc: "Operations & Staffing" },
          { title: "Optimize", desc: "Scheme Empanelment (PMJAY/TPA)" }
        ]}
      />

      {/* 5. The Software + Consulting Differentiator */}
      <WhyChooseUs 
        title="We don't just give advice. We give you the Operating System."
        points={[
          "Live Gap Analysis Dashboard",
          "Automated SOP Generation",
          "Real-time Compliance Alerts"
        ]}
      />

      {/* 6. High-Conversion Footer */}
      <StickyCTA 
        text="Ready to digitize your hospital's growth?" 
        buttonText="Launch App Dashboard"
        url="https://app.hospitalprojectconsultancy.com/signup"
      />
    </div>
  );
}