import { Navigate, Route, Routes, useLocation } from 'react-router';
import { Header } from './components/Chrome';
import Embouchure from './screens/Embouchure';
import Fingerings from './screens/Fingerings';
import Guided from './screens/Guided';
import Practice from './screens/Practice';
import Progress from './screens/Progress';
import { MOBILE_TABS, isImplemented } from './routes';
import { TabBar } from './ui/TabBar';

const TABS = MOBILE_TABS.map((tab) => ({ ...tab, disabled: !isImplemented(tab.to) }));

export default function App() {
  const { search } = useLocation();
  return (
    <div className="flex min-h-screen flex-col pb-[89px] lg:pb-0">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/leitura" element={<Practice />} />
          <Route path="/embocadura" element={<Embouchure />} />
          <Route path="/escala" element={<Guided />} />
          <Route path="/dedilhados" element={<Fingerings />} />
          <Route path="/progresso" element={<Progress />} />
          {/* mantém ?seed= no redirecionamento */}
          <Route path="*" element={<Navigate to={{ pathname: '/leitura', search }} replace />} />
        </Routes>
      </main>
      <TabBar items={TABS} />
    </div>
  );
}
