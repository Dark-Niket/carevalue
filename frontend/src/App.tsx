import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { StepperNav } from './components/layout/StepperNav';
import { CareWeaveProvider, useCareWeave } from './context/CareWeaveContext';
import { BenefitSimulatorPage } from './pages/BenefitSimulatorPage';
import { CareMapperPage } from './pages/CareMapperPage';
import { HouseholdSetupPage } from './pages/HouseholdSetupPage';
import { ImpactDashboardPage } from './pages/ImpactDashboardPage';
import { LandingPage } from './pages/LandingPage';
import { SummaryPage } from './pages/SummaryPage';

function CareWeaveShell() {
  const { currentStep } = useCareWeave();

  const renderPage = () => {
    switch (currentStep) {
      case 'landing':
        return <LandingPage />;
      case 'household':
        return <HouseholdSetupPage />;
      case 'care-mapper':
        return <CareMapperPage />;
      case 'dashboard':
        return <ImpactDashboardPage />;
      case 'benefit-simulator':
        return <BenefitSimulatorPage />;
      case 'summary':
        return <SummaryPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8FC]">
      <Header />
      <StepperNav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <CareWeaveProvider>
      <CareWeaveShell />
    </CareWeaveProvider>
  );
}

export default App;
