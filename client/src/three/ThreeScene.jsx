import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, OrthographicCamera, Environment, ContactShadows } from '@react-three/drei';
import Room from './Room';
import FurnitureItem from './FurnitureItem';

const ThreeScene = ({ layout, roomSize, wallColor, furniture, selectedId, viewMode, lightIntensity, onSelect, onUpdate, onRemove, hasModalOpen }) => {
    const controlsRef = useRef();

    const resetView = () => {
        if (controlsRef.current) {
            controlsRef.current.reset();
            if (viewMode === '3D') {
                controlsRef.current.object.position.set(10, 10, 10);
            } else {
                controlsRef.current.object.position.set(0, 15, 0);
            }
            controlsRef.current.target.set(0, 0, 0);
            controlsRef.current.update();
        }
    };

    const currentBounds = roomSize || { width: 10, depth: 10 };

    return (
        <div style={{ width: '100%', height: 'calc(100vh - 120px)', background: '#0f172a', borderRadius: '1.5rem', overflow: 'hidden', position: 'relative', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
            <Canvas shadows onPointerMissed={() => onSelect(null)}>
                {viewMode === '3D' ? (
                    <PerspectiveCamera makeDefault position={[10, 10, 10]} fov={50} />
                ) : (
                    <OrthographicCamera makeDefault position={[0, 10, 0]} zoom={60} far={100} near={0.1} />
                )}
                
                <OrbitControls 
                    ref={controlsRef} 
                    makeDefault 
                    minDistance={2} 
                    maxDistance={30} 
                    maxPolarAngle={viewMode === '3D' ? Math.PI / 2.1 : 0} 
                    enableRotate={viewMode === '3D'}
                    screenSpacePanning={true}
                />

                <ambientLight intensity={viewMode === '2D' ? 1.5 : 0.4 * lightIntensity} />
                <directionalLight position={[10, 15, 5]} intensity={viewMode === '2D' ? 0.5 : 1.2 * lightIntensity} castShadow shadow-mapSize={[2048, 2048]} />
                <Environment preset="city" />

                <Room layout={layout} roomSize={currentBounds} wallColor={wallColor} onSelect={onSelect} />

                {furniture.map((item) => (
                    <FurnitureItem
                        key={item.id}
                        item={item}
                        isSelected={selectedId === item.id}
                        onSelect={onSelect}
                        onUpdate={onUpdate}
                        onRemove={onRemove}
                        roomBounds={currentBounds}
                        hasModalOpen={hasModalOpen}
                    />
                ))}

                {viewMode === '3D' && <ContactShadows position={[0, -0.01, 0]} opacity={0.4} scale={30} blur={2.5} far={4.5} />}
            </Canvas>

            <button
                onClick={resetView}
                style={{
                    position: 'absolute',
                    bottom: '1.5rem',
                    right: '1.5rem',
                    padding: '0.6rem 1.2rem',
                    background: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.75rem',
                    cursor: 'pointer',
                    zIndex: 10,
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}
            >
                Reset {viewMode} View
            </button>
        </div>
    );
};

export default ThreeScene;
