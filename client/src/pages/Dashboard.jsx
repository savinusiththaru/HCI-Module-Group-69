import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuthContext';
import { LogOut, Home, Palette, Layout, Settings, Trash2, BarChart2, Sun, Moon, Plus, ShoppingBag, Maximize, RotateCcw, Sliders } from 'lucide-react';
import ThreeScene from '../three/ThreeScene';
import { FURNITURE_CATALOG } from '../utils/furnitureCatalog';
import designService from '../services/designService';
import PaymentModal from '../components/PaymentModal';
import toast, { Toaster } from 'react-hot-toast';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [roomLayout, setRoomLayout] = useState('standard');
    const [roomSize, setRoomSize] = useState({ width: 10, depth: 10 });
    const [wallColor, setWallColor] = useState('#ffffff');
    const [furniture, setFurniture] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [viewMode, setViewMode] = useState('3D');
    const [lightIntensity, setLightIntensity] = useState(1);
    const [designs, setDesigns] = useState([]);
    const [showDesignModal, setShowDesignModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [isNamingDesign, setIsNamingDesign] = useState(false);
    const [designName, setDesignName] = useState('');

    useEffect(() => {
        const handleError = (e) => console.error('GLOBAL_ERROR_CAUGHT:', e.message, e.filename, e.lineno);
        window.addEventListener('error', handleError);
        return () => window.removeEventListener('error', handleError);
    }, []);
    const [startTime] = useState(Date.now());
    const [actionCount, setActionCount] = useState(0);
    const [isSaving, setIsSaving] = useState(false);

    // Undo System
    const [history, setHistory] = useState([]);

    const saveToHistory = useCallback(() => {
        setHistory(prev => [...prev.slice(-19), JSON.parse(JSON.stringify(furniture))]);
    }, [furniture]);

    const undo = () => {
        if (history.length === 0) return;
        const prev = history[history.length - 1];
        setHistory(prevHistory => prevHistory.slice(0, -1));
        setFurniture(prev);
        toast.success('Action undone', { icon: '↩️' });
    };

    const layouts = [
        { id: 'standard', name: 'Standard Room', w: 10, d: 10 },
        { id: 'studio', name: 'Studio Flat', w: 12, d: 8 },
        { id: 'gallery', name: 'Gallery Space', w: 15, d: 6 },
        { id: 'corner', name: 'L-Corner', w: 8, d: 8 },
        { id: 'hallway', name: 'Hallway', w: 4, d: 15 },
        { id: 'square', name: 'Compact Square', w: 7, d: 7 },
    ];

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        if (user) {
            designService.getDesigns(user.token).then(setDesigns).catch(console.error);
        }
    }, [user]);

    const addFurniture = (item) => {
        saveToHistory();
        const newFurniture = {
            ...item,
            id: Date.now().toString(),
            furnitureId: item.id,
            position: [0, 0, 0],
            rotation: [0, 0, 0],
            scale: 1,
            customColor: item.color
        };
        setFurniture([...furniture, newFurniture]);
        setSelectedId(newFurniture.id);
        setActionCount(prev => prev + 1);
        toast.success(`Added ${item.name}`);
    };

    const updateFurniture = (id, data) => {
        setFurniture(furniture.map((f) => (f.id === id ? { ...f, ...data } : f)));
        setActionCount(prev => prev + 1);
    };

    const removeFurniture = (id) => {
        saveToHistory();
        setFurniture(furniture.filter((f) => f.id !== id));
        if (selectedId === id) setSelectedId(null);
        setActionCount(prev => prev + 1);
        toast.error('Item removed');
    };

    const onSave = async () => {
        if (furniture.length === 0) {
            toast.error('Add some furniture before saving!');
            return;
        }
        
        if (!designName) {
            toast.error('Please enter a design name');
            return;
        }

        setIsSaving(true);
        try {
            const designData = {
                name: designName,
                roomSettings: {
                    layoutType: roomLayout,
                    wallColor,
                    dimensions: {
                        width: roomSize.width,
                        depth: roomSize.depth
                    }
                },
                furniture: furniture.map(f => ({
                    furnitureId: f.furnitureId,
                    position: { x: f.position[0], y: f.position[1], z: f.position[2] },
                    rotation: { x: f.rotation[0], y: f.rotation[1], z: f.rotation[2] },
                    scale: f.scale,
                    color: f.customColor
                }))
            };

            const saved = await designService.saveDesign(designData, user.token);
            setDesigns([...designs, saved]);
            setIsNamingDesign(false);
            setDesignName('');

            const duration = Math.floor((Date.now() - startTime) / 1000);
            await designService.saveLog({
                action: 'SAVE_DESIGN',
                taskName: 'Create Room Design',
                duration,
                actionCount,
                errorCount: 0
            }, user.token);

            toast.success('Design saved to My Designs!');
        } catch (err) {
            console.error('Save Error:', err);
            toast.error('Failed to save design');
        } finally {
            setIsSaving(false);
        }
    };

    const loadDesign = (design) => {
        saveToHistory();
        setRoomLayout(design.roomSettings.layoutType || 'standard');
        setWallColor(design.roomSettings.wallColor);
        setRoomSize({
            width: design.roomSettings.dimensions?.width || 10,
            depth: design.roomSettings.dimensions?.depth || 10
        });
        setFurniture(design.furniture.map(f => {
            const catalogItem = FURNITURE_CATALOG.find(c => c.id === f.furnitureId);
            return {
                ...catalogItem,
                id: f._id,
                furnitureId: f.furnitureId,
                position: [f.position.x, f.position.y, f.position.z],
                rotation: [f.rotation.x, f.rotation.y, f.rotation.z],
                scale: f.scale || 1,
                customColor: f.color || catalogItem?.color
            };
        }));
        setShowDesignModal(false);
        toast.success(`Loaded ${design.name}`);
    };

    const totalCost = furniture.reduce((acc, f) => acc + (f.price || 0), 0);
    const colors = [
        '#ffffff', '#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#1e293b',
        '#fee2e2', '#fecaca', '#fca5a5', '#f87171', '#ef4444', '#dc2626',
        '#fef3c7', '#fde68a', '#fcd34d', '#fbbf24', '#f59e0b', '#d97706',
        '#dcfce7', '#bbf7d0', '#86efac', '#4ade80', '#22c55e', '#16a34a',
        '#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6', '#2563eb',
        '#f5f3ff', '#ddd6fe', '#c4b5fd', '#a78bfa', '#8b5cf6', '#7c3aed'
    ];

    const selectedFurniture = furniture.find(f => f.id === selectedId);

    return (
        <div className="dashboard-layout">
            <Toaster position="bottom-right" />
            <nav className="navbar">
                <div className="nav-brand">
                    <Home size={24} strokeWidth={2.5} />
                    <span>ViziRoom 3D</span>
                </div>
                <div className="nav-user">
                    <div className="view-toggle" style={{ display: 'flex', gap: '0.25rem', background: 'var(--bg-tertiary)', padding: '0.25rem', borderRadius: '0.5rem', marginRight: '1rem' }}>
                        <button
                            onClick={() => setViewMode('3D')}
                            style={{ 
                                padding: '0.4rem 0.8rem', 
                                border: 'none', 
                                borderRadius: '0.4rem', 
                                cursor: 'pointer', 
                                fontSize: '0.75rem', 
                                fontWeight: 700, 
                                background: viewMode === '3D' ? 'var(--accent)' : 'transparent', 
                                color: viewMode === '3D' ? 'white' : 'var(--text-secondary)' 
                            }}
                        >3D</button>
                        <button
                            onClick={() => setViewMode('2D')}
                            style={{ 
                                padding: '0.4rem 0.8rem', 
                                border: 'none', 
                                borderRadius: '0.4rem', 
                                cursor: 'pointer', 
                                fontSize: '0.75rem', 
                                fontWeight: 700, 
                                background: viewMode === '2D' ? 'var(--accent)' : 'transparent', 
                                color: viewMode === '2D' ? 'white' : 'var(--text-secondary)' 
                            }}
                        >2D</button>
                    </div>
                    {user?.role === 'admin' && (
                        <Link to="/admin" className="admin-link" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: 'var(--accent)', background: 'rgba(99, 102, 241, 0.1)', padding: '0.4rem 0.8rem', borderRadius: '0.5rem' }}>
                            <BarChart2 size={18} /> Admin Panel
                        </Link>
                    )}
                    <span>{user?.name}</span>
                    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="theme-btn" title="Toggle Theme">
                        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <button onClick={logout} className="logout-btn" title="Logout">
                        <LogOut size={18} />
                    </button>
                </div>
            </nav>

            <div className="main-content">
                <aside className="sidebar left-sidebar">
                    <div className="section-header">
                        <h3><Layout size={20} /> Furniture Catalog</h3>
                    </div>
                    <div className="furniture-list">
                        {FURNITURE_CATALOG.map((item) => (
                            <button key={item.id} className="furniture-card" onClick={() => addFurniture(item)}>
                                <div className="item-icon">
                                    {item.category === 'sofa' && '🛋️'}
                                    {item.category === 'table' && '🍱'}
                                    {item.category === 'chair' && '🪑'}
                                    {item.category === 'bed' && '🛏️'}
                                    {item.category === 'decor' && '💡'}
                                    {item.category === 'storage' && '📦'}
                                </div>
                                <div className="item-info">
                                    <span className="item-name">{item.name}</span>
                                    <span className="item-cat">${item.price}</span>
                                </div>
                                <Plus size={16} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                            </button>
                        ))}
                    </div>

                    {selectedFurniture && (
                        <div className="properties-panel" style={{ marginTop: 'auto', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: '1rem', border: '1px solid var(--accent)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <h4 style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Sliders size={16} /> Edit Item</h4>
                                <button onClick={() => removeFurniture(selectedId)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                            </div>

                            <div className="setting-group" style={{ marginBottom: '1rem' }}>
                                <label style={{ fontSize: '0.7rem' }}><Maximize size={12} /> Scale: {selectedFurniture.scale}x</label>
                                <input
                                    type="range"
                                    min="0.5"
                                    max="2.5"
                                    step="0.1"
                                    value={selectedFurniture.scale}
                                    onChange={(e) => updateFurniture(selectedId, { scale: parseFloat(e.target.value) })}
                                    style={{ width: '100%', accentColor: 'var(--accent)' }}
                                />
                            </div>

                            <div className="setting-group">
                                <label style={{ fontSize: '0.7rem' }}><Palette size={12} /> Item Color</label>
                                <div className="color-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
                                    {colors.slice(0, 18).map((c) => (
                                        <button
                                            key={c}
                                            className="color-btn"
                                            style={{ backgroundColor: c, width: '20px', height: '20px' }}
                                            onClick={() => updateFurniture(selectedId, { customColor: c })}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </aside>

                <main className="scene-container">
                    <div className="scene-toolbar" style={{ position: 'absolute', top: '2.5rem', left: '2.5rem', zIndex: 10, display: 'flex', gap: '0.5rem' }}>
                        <button className="theme-btn" onClick={undo} disabled={history.length === 0} title="Undo (Ctrl+Z)">
                            <RotateCcw size={18} />
                        </button>
                        <div style={{ background: 'var(--glass)', padding: '0.4rem 1rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem', backdropFilter: 'blur(10px)', border: '1px solid var(--border)' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)' }}>{viewMode} Mode</span>
                        </div>
                    </div>
                    <ThreeScene
                        layout={roomLayout}
                        roomSize={roomSize}
                        wallColor={wallColor}
                        furniture={furniture}
                        selectedId={selectedId}
                        viewMode={viewMode}
                        lightIntensity={lightIntensity}
                        onSelect={setSelectedId}
                        onUpdate={updateFurniture}
                        onRemove={removeFurniture}
                        hasModalOpen={showDesignModal || showPaymentModal || isNamingDesign}
                    />
                </main>

                <aside className="sidebar right-sidebar">
                    <div className="section-header">
                        <h3><Settings size={20} /> Room Specs</h3>
                    </div>

                    <div className="setting-group">
                        <label><Maximize size={16} /> Dimensions (Meters)</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <div>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Width</span>
                                <input
                                    type="number"
                                    value={roomSize.width}
                                    onChange={(e) => setRoomSize({ ...roomSize, width: Math.max(2, parseFloat(e.target.value) || 2) })}
                                    style={{ width: '100%', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '0.4rem', color: 'white', padding: '0.4rem' }}
                                />
                            </div>
                            <div>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Depth</span>
                                <input
                                    type="number"
                                    value={roomSize.depth}
                                    onChange={(e) => setRoomSize({ ...roomSize, depth: Math.max(2, parseFloat(e.target.value) || 2) })}
                                    style={{ width: '100%', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '0.4rem', color: 'white', padding: '0.4rem' }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="setting-group">
                        <label><Layout size={16} /> Layout Preset</label>
                        <div className="layout-grid">
                            {layouts.map((l) => (
                                <button
                                    key={l.id}
                                    className={`layout-btn ${roomLayout === l.id ? 'active' : ''}`}
                                    onClick={() => {
                                        setRoomLayout(l.id);
                                        setRoomSize({ width: l.w, depth: l.d });
                                        setActionCount(prev => prev + 1);
                                    }}
                                >
                                    {l.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="setting-group">
                        <label><Palette size={16} /> Wall Color</label>
                        <div className="color-grid">
                            {colors.map((c) => (
                                <button
                                    key={c}
                                    className={`color-btn ${wallColor.toLowerCase() === c.toLowerCase() ? 'active' : ''}`}
                                    style={{ backgroundColor: c }}
                                    onClick={() => setWallColor(c)}
                                    title={c}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="setting-group">
                        <label><Sun size={16} /> Shading (Light Intensity)</label>
                        <input
                            type="range"
                            min="0.2"
                            max="2"
                            step="0.1"
                            value={lightIntensity}
                            onChange={(e) => setLightIntensity(parseFloat(e.target.value))}
                            style={{ width: '100%', accentColor: 'var(--accent)' }}
                        />
                    </div>

                    <div className="setting-group" style={{ marginTop: 'auto', gap: '0.75rem', paddingBottom: '1rem' }}>
                        {isNamingDesign ? (
                            <div className="save-input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--accent)' }}>
                                <label style={{ fontSize: '0.75rem' }}>Design Name</label>
                                <input 
                                    type="text" 
                                    value={designName} 
                                    onChange={(e) => setDesignName(e.target.value)}
                                    placeholder="Living Room..."
                                    autoFocus
                                    style={{ width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '0.4rem', color: 'var(--text-primary)', padding: '0.5rem' }}
                                />
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button className="btn-primary" onClick={onSave} disabled={isSaving} style={{ flex: 1, padding: '0.4rem' }}>
                                        {isSaving ? '...' : 'Confirm'}
                                    </button>
                                    <button className="layout-btn" onClick={() => setIsNamingDesign(false)} style={{ flex: 1, padding: '0.4rem' }}>Cancel</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <button className="layout-btn" onClick={() => setShowDesignModal(true)} style={{ width: '100%', textAlign: 'center' }}>
                                    My Designs ({designs.length})
                                </button>
                                <button className="btn-primary" onClick={() => setIsNamingDesign(true)}>
                                    Save Design
                                </button>
                            </>
                        )}
                        <button 
                            className="btn-primary" 
                            onClick={() => {
                                if (furniture.length === 0) return toast.error('Add furniture to your room before checking out!');
                                setShowPaymentModal(true);
                            }}
                            style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
                        >
                            Checkout Now
                        </button>
                    </div>
                </aside>
            </div>

            {showDesignModal && (
                <div className="modal-overlay" onClick={() => setShowDesignModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                            <h3 style={{ margin: 0 }}>My Designs</h3>
                            <button onClick={() => setShowDesignModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>
                        <div className="design-list">
                            {designs.length === 0 ? (
                                <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No saved designs found.</p>
                            ) : (
                                designs.map(d => (
                                    <div key={d._id} className="design-item">
                                        <div className="design-details" style={{ display: 'flex', flexDirection: 'column' }}>
                                            <strong style={{ color: 'var(--text-primary)' }}>{d.name}</strong>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(d.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <div className="design-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button className="layout-btn active" onClick={(e) => { e.stopPropagation(); loadDesign(d); }} style={{ padding: '0.4rem 0.8rem' }}>Load</button>
                                            <button 
                                                 className="delete-design-btn" 
                                                 onClick={async (e) => {
                                                     e.preventDefault();
                                                     e.stopPropagation();
                                                     console.log('DASHBOARD_DELETE_CLICKED', d._id);
                                                     if (window.confirm(`Delete design "${d.name}"?`)) {
                                                         try {
                                                             await designService.deleteDesign(d._id, user.token);
                                                             setDesigns(prev => prev.filter(des => des._id !== d._id));
                                                             toast.success('Design deleted successfully');
                                                         } catch (err) {
                                                             console.error('Delete Error:', err);
                                                             toast.error('Failed to delete design');
                                                         }
                                                     }
                                                 }} 
                                                 style={{ 
                                                     padding: '0.4rem', 
                                                     background: 'rgba(239, 68, 68, 0.1)', 
                                                     borderColor: 'rgba(239, 68, 68, 0.2)',
                                                     display: 'flex',
                                                     alignItems: 'center',
                                                     justifyContent: 'center',
                                                     cursor: 'pointer',
                                                     zIndex: 10
                                                 }}
                                             >
                                                 <Trash2 size={16} color="#ef4444" style={{ pointerEvents: 'none' }} />
                                             </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            <PaymentModal
                isOpen={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                furnitureItems={furniture}
                onSuccess={() => {
                    setShowPaymentModal(false);
                    toast.success('Order placed successfully!');
                }}
            />
        </div>
    );
};

export default Dashboard;
