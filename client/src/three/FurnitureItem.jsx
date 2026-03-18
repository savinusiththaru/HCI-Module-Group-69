import { useRef } from 'react';
import { PivotControls, Html } from '@react-three/drei';
import * as THREE from 'three';

const FurnitureItem = ({
    item,
    isSelected,
    onSelect,
    onUpdate,
    onRemove,
    roomBounds,
    hasModalOpen
}) => {
    const meshRef = useRef();
    const { width, depth } = roomBounds;

    const handleDrag = (local) => {
        const position = new THREE.Vector3();
        const rotation = new THREE.Quaternion();
        const scale = new THREE.Vector3();
        
        local.decompose(position, rotation, scale);
        
        // Convert quaternion to Euler
        const euler = new THREE.Euler().setFromQuaternion(rotation);

        // Boundary constraints
        const halfW = width / 2;
        const halfD = depth / 2;

        const clampedX = Math.max(-halfW + 0.2, Math.min(halfW - 0.2, position.x));
        const clampedZ = Math.max(-halfD + 0.2, Math.min(halfD - 0.2, position.z));

        onUpdate(item.id, {
            position: [clampedX, 0, clampedZ],
            rotation: [euler.x, euler.y, euler.z]
        });
    };

    return (
        <group position={item.position} rotation={item.rotation} scale={[item.scale || 1, item.scale || 1, item.scale || 1]}>
            <PivotControls
                visible={isSelected}
                depthTest={false}
                fixed={true}
                scale={50}
                anchor={[0, 0, 0]}
                onDrag={handleDrag}
                activeAxes={[true, false, true]} // Movement on XZ plane
            >
                <mesh
                    ref={meshRef}
                    onClick={(e) => {
                        e.stopPropagation();
                        onSelect(item.id);
                    }}
                    castShadow
                >
                    {item.type === 'box' && <boxGeometry args={item.args} />}
                    {item.type === 'cylinder' && <cylinderGeometry args={item.args} />}
                    {item.type === 'sphere' && <sphereGeometry args={item.args} />}

                    <meshStandardMaterial
                        color={item.customColor || item.color}
                        roughness={0.4}
                        metalness={0.1}
                        emissive={isSelected ? '#4f46e5' : '#000000'}
                        emissiveIntensity={isSelected ? 0.3 : 0}
                    />
                </mesh>
            </PivotControls>

            {isSelected && !hasModalOpen && (
                <Html 
                    distanceFactor={10} 
                    position={[0, 2 / (item.scale || 1), 0]}
                    style={{ pointerEvents: 'none' }}
                >
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.95)',
                        color: 'white',
                        padding: '6px 12px',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        pointerEvents: 'auto'
                    }} onClick={(e) => {
                        e.stopPropagation();
                        onRemove(item.id);
                    }}>
                        Remove
                    </div>
                </Html>
            )}
        </group>
    );
};

export default FurnitureItem;
