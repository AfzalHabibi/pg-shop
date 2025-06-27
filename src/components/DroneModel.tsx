import React, { Suspense, useRef } from "react";
//@ts-ignore
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, Stage } from "@react-three/drei";

// Model component that loads and displays the 3D drone
function Model({ modelPath, scale = 1, ...props }) {
  //@ts-ignore
  const group = useRef();
  //@ts-ignore
  const { scene } = useGLTF(modelPath);

  // Add simple rotation animation
  useFrame((state) => {
    if (group.current) {
      //@ts-ignore
      group.current.rotation.y = state.clock.getElapsedTime() * 0.15;
    }
  });

  return (
    <primitive
      ref={group}
      object={scene}
      scale={[scale, scale, scale]}
      {...props}
    />
  );
}

// Main component that sets up the Canvas and environment
const DroneModel = ({ modelPath = "/3.glb" }) => {
  return (
    <div style={{ height: "800px", width: "100%" }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <Suspense fallback={null}>
          <Stage environment="city" intensity={0.6}>
            <Model modelPath={modelPath} scale={1.5} />
          </Stage>
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 2}
          />
          <Environment preset="sunset" />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default DroneModel;
