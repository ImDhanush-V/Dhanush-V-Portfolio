"use client";

import { Cloud, Clouds } from "@react-three/drei";
import * as THREE from "three";

/**
 * Soft atmospheric 3D volumetric clouds positioned cleanly below the opening
 * cliff overlook (y = -8.5) so no cloud ever passes in front of the standing
 * character at the start, enveloping the descent toward the Shoji doorway.
 */
const CloudContainer = () => {
  return (
    <Clouds material={THREE.MeshBasicMaterial} position={[0, -8.5, 1.5]} frustumCulled={false}>
      <Cloud
        seed={1}
        segments={1}
        concentrate="inside"
        bounds={[10, 5, 8]}
        growth={3}
        position={[-2.2, 0, -1]}
        smallestVolume={2}
        scale={1.8}
        volume={2}
        speed={0.2}
        fade={5}
        color="#cbd5e1"
      />
      <Cloud
        seed={3}
        segments={1}
        concentrate="outside"
        bounds={[10, 5, 8]}
        growth={2}
        position={[2.5, -1, 1.5]}
        smallestVolume={2}
        scale={1.2}
        volume={2}
        fade={3}
        speed={0.1}
        color="#94a3b8"
      />
      <Cloud
        seed={4}
        segments={1}
        concentrate="outside"
        bounds={[10, 14, 12]}
        growth={4}
        position={[-9, -6, 3]}
        smallestVolume={2}
        scale={2}
        speed={0.2}
        volume={3}
        color="#cbd5e1"
      />
      <Cloud
        seed={5}
        segments={1}
        concentrate="outside"
        bounds={[6, 5, 6]}
        growth={2}
        position={[6.5, -3, 6]}
        smallestVolume={2}
        scale={2}
        volume={2}
        fade={0.1}
        speed={0.1}
        color="#94a3b8"
      />
      <Cloud
        seed={6}
        segments={1}
        concentrate="outside"
        bounds={[6, 5, 6]}
        growth={2}
        position={[0, -11, 14]}
        smallestVolume={2}
        scale={3.6}
        volume={3}
        fade={0.1}
        speed={0.1}
        color="#cbd5e1"
      />
      <Cloud
        seed={7}
        segments={1}
        concentrate="outside"
        bounds={[6, 5, 6]}
        growth={2}
        position={[9, -9, -4]}
        smallestVolume={2}
        scale={2.8}
        volume={3}
        fade={0.1}
        speed={0.1}
        color="#94a3b8"
      />
    </Clouds>
  );
};

export default CloudContainer;
