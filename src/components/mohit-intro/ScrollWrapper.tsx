"use client";

import { useScroll } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import * as THREE from "three";
import { useIntroScrollStore } from "./stores";

const ScrollWrapper = (props: { children: React.ReactNode | React.ReactNode[] }) => {
  const { camera } = useThree();
  const data = useScroll();
  const setScrollProgress = useIntroScrollStore((state) => state.setScrollProgress);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useFrame((state, delta) => {
    if (data) {
      const a = data.range(0, 0.24);
      const b = data.range(0.2, 0.72);
      const centerDoor = data.range(0.22, 0.2);
      const castleFall = data.range(0.45, 0.42);

      camera.rotation.x = THREE.MathUtils.damp(
        camera.rotation.x,
        -0.5 * Math.PI * a,
        5,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(camera.position.y, -43.2 * b, 7, delta);
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        5 + 0.69 * centerDoor,
        7,
        delta
      );
      // Smooth Zenitsu-style disorienting camera roll mid-fall inside the Infinity Castle
      camera.rotation.z = THREE.MathUtils.damp(
        camera.rotation.z,
        Math.sin(castleFall * Math.PI) * 0.24,
        4.5,
        delta
      );

      setScrollProgress(data.range(0, 1));

      if (!isMobile) {
        camera.rotation.y = THREE.MathUtils.lerp(
          camera.rotation.y,
          -(state.pointer.x * Math.PI) / 90,
          0.05
        );
      }
    }
  });

  const children = Array.isArray(props.children) ? props.children : [props.children];

  return (
    <>
      {children.map((child, index) => (
        <group key={index}>{child}</group>
      ))}
    </>
  );
};

export default ScrollWrapper;
