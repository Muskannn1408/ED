import React, { useEffect, useState } from 'react';
import { Camera, Image as ImageIcon, Sparkles } from 'lucide-react';
import { loadModels } from './utils/faceApiHelper';

import CameraFeed from './components/CameraFeed';
import ImageUploader from './components/ImageUploader';
import EmotionDashboard from './components/EmotionDashboard';

import './index.css';

function App() {
    const [isModelLoaded, setIsModelLoaded] = useState(false);
    const [activeTab, setActiveTab] = useState('camera'); // 'camera' or 'image'
    const [currentExpressions, setCurrentExpressions] = useState(null);

    useEffect(() => {
        const initModels = async () => {
            try {
                await loadModels();
                setIsModelLoaded(true);
            } catch (e) {
                console.error("Initialization failed.");
            }
        };
        initModels();
    }, []);

    const handleEmotionDetected = (expressions) => {
        setCurrentExpressions(expressions);
    };

    return (
        <div className="app-container">
            <header className="header glass-panel" style={{ padding: '1rem 2rem' }}>
                <div className="logo">
                    <Sparkles color="var(--accent-light)" />
                    EmotiCore
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.375rem', borderRadius: '99px' }}>
                    <button 
                        className={`btn ${activeTab === 'camera' ? 'active' : ''}`}
                        style={{ border: 'none', background: activeTab === 'camera' ? 'var(--surface-hover)' : 'transparent' }}
                        onClick={() => { setActiveTab('camera'); setCurrentExpressions(null); }}
                    >
                        <Camera size={16} /> Live Feed
                    </button>
                    <button 
                        className={`btn ${activeTab === 'image' ? 'active' : ''}`}
                        style={{ border: 'none', background: activeTab === 'image' ? 'var(--surface-hover)' : 'transparent' }}
                        onClick={() => { setActiveTab('image'); setCurrentExpressions(null); }}
                    >
                        <ImageIcon size={16} /> Photo Upload
                    </button>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: isModelLoaded ? 'var(--emotion-happy)' : 'var(--emotion-surprised)' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: isModelLoaded ? 'var(--emotion-happy)' : 'var(--emotion-surprised)', boxShadow: `0 0 10px ${isModelLoaded ? 'var(--emotion-happy)' : 'var(--emotion-surprised)'}` }} />
                    {isModelLoaded ? 'AI Core Online' : 'Loading Neural Nets...'}
                </div>
            </header>

            <main className="main-grid">
                <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {!isModelLoaded && (
                        <div className="glass-panel loader-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                            <div className="loader">
                                <Sparkles size={40} color="var(--accent-light)" />
                                <h3 style={{ fontSize: '1.5rem', color: 'var(--text-main)', marginTop: '1rem' }}>Initializing AI Models</h3>
                                <p style={{ maxWidth: '400px', margin: '0 auto' }}>Downloading neural networks securely to your browser. Your image data never leaves this device.</p>
                            </div>
                        </div>
                    )}
                    
                    {isModelLoaded && activeTab === 'camera' && (
                        <CameraFeed isModelLoaded={isModelLoaded} onEmotionDetected={handleEmotionDetected} />
                    )}
                    
                    {isModelLoaded && activeTab === 'image' && (
                        <ImageUploader isModelLoaded={isModelLoaded} onEmotionDetected={handleEmotionDetected} />
                    )}
                </section>
                
                <aside>
                    <EmotionDashboard currentExpressions={currentExpressions} />
                </aside>
            </main>
        </div>
    );
}

export default App;
