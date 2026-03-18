import { DoubleSide } from 'three';

const layouts = {
    standard: { walls: [true, true, true, true] },
    studio: { walls: [true, true, true, true] },
    gallery: { walls: [true, true, true, true] },
    corner: { walls: [true, true, false, false] },
    hallway: { walls: [true, true, true, true] },
    square: { walls: [true, true, true, true] },
};

const Room = ({ layout = 'standard', roomSize, wallColor = '#ffffff', onSelect }) => {
    const currentLayout = layouts[layout] || layouts.standard;
    const { width, depth } = roomSize || { width: 10, depth: 10 };
    const { walls } = currentLayout;

    return (
        <group>
            {/* Floor */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow
                onPointerDown={(e) => {
                    e.stopPropagation();
                    onSelect(null);
                }}
            >
                <planeGeometry args={[width, depth]} />
                <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>

            {/* Grid Helper - dynamic based on max dimension */}
            <gridHelper 
                args={[Math.max(width, depth) + 5, Math.ceil(Math.max(width, depth) + 5), 0x475569, 0x1e293b]} 
                position={[0, 0.01, 0]} 
            />

            {/* Walls */}
            {/* Front */}
            {walls[0] && (
                <mesh position={[0, 1.5, -depth / 2]} receiveShadow>
                    <boxGeometry args={[width, 3, 0.1]} />
                    <meshStandardMaterial color={wallColor} side={DoubleSide} />
                </mesh>
            )}
            {/* Back */}
            {walls[1] && (
                <mesh position={[0, 1.5, depth / 2]} receiveShadow>
                    <boxGeometry args={[width, 3, 0.1]} />
                    <meshStandardMaterial color={wallColor} side={DoubleSide} />
                </mesh>
            )}
            {/* Left */}
            {walls[2] && (
                <mesh position={[-width / 2, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
                    <boxGeometry args={[depth, 3, 0.1]} />
                    <meshStandardMaterial color={wallColor} side={DoubleSide} />
                </mesh>
            )}
            {/* Right */}
            {walls[3] && (
                <mesh position={[width / 2, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
                    <boxGeometry args={[depth, 3, 0.1]} />
                    <meshStandardMaterial color={wallColor} side={DoubleSide} />
                </mesh>
            )}
        </group>
    );
};

export default Room;
