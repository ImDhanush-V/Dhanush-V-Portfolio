"use client";

import { Text } from "@react-three/drei";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import AnimeWorldProps from "../models/AnimeWorldProps";
import CloudContainer from "../models/Cloud";
import InfinityCastleCorridor from "../models/InfinityCastleCorridor";
import SakuraCloudParticles from "../models/SakuraCloudParticles";
import ShojiDoorModel from "../models/ShojiDoorModel";
import StarsContainer from "../models/Stars";
import { useIntroScrollStore } from "../stores";

const Hero = () => {
  const titleRef = useRef<THREE.Mesh>(null);
  const introLoaded = useIntroScrollStore((s) => s.introLoaded);

  useEffect(() => {
    if (introLoaded && titleRef.current) {
      gsap.fromTo(
        titleRef.current.position,
        {
          y: -4.5,
        },
        {
          y: 4.1,
          duration: 2.6,
          ease: "power3.out",
        }
      );
    }
  }, [introLoaded]);

  return (
    <>
      <Text
        ref={titleRef}
        position={[0, 4.1, -10]}
        font="./soria-font.ttf"
        fontSize={1.22}
        maxWidth={15.5}
        lineHeight={1.12}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
      >
        Beyond the stars, a new world awakens.
      </Text>
      <StarsContainer />
      <CloudContainer />
      <SakuraCloudParticles />
      <AnimeWorldProps />
      <group position={[0, -25, 5.69]}>
        <pointLight castShadow position={[1, 1, -2.5]} intensity={60} distance={10} />
        <ShojiDoorModel receiveShadow />
      </group>
      <InfinityCastleCorridor />
    </>
  );
};

export default Hero;
