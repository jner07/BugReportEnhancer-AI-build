import { useState } from 'react';
import MainPage from './components/MainPage';
import SettingsModal from './components/SettingsModal';

function App() {
    const [showSettings, setShowSettings] = useState(false);

    return (
        <div className="app">
            <MainPage onOpenSettings={() => setShowSettings(true)} />
            {showSettings && (
                <SettingsModal onClose={() => setShowSettings(false)} />
            )}
        </div>
    );
}

export default App;
