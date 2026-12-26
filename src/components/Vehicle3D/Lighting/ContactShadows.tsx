"use client";
/* eslint-disable react-hooks/immutability -- the render loop mutates Three.js objects imperatively, by design (R3F useFrame). */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { Color, Mesh, MeshDepthMaterial, PlaneGeometry, ShaderMaterial, WebGLRenderTarget, type Group, type OrthographicCamera } from "three";
import { HorizontalBlurShader } from "three/examples/jsm/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/examples/jsm/shaders/VerticalBlurShader.js";

type ContactShadowsProps = Omit<ThreeElements["group"], "scale"> & {
  scale?: number | [number, number];
  frames?: number;
  opacity?: number;
  blur?: number;
  far?: number;
  resolution?: number;
  color?: string;
};

/**
 * Soft contact shadow under a vehicle. Same rendering as drei's `ContactShadows` (MIT,
 * pmndrs/drei: depth render from below, two blur passes), with one difference: it disposes its
 * render targets, plane geometry and internal materials when it unmounts. drei's version does
 * not, so every remount (a vehicle entering the showroom window, or switching vehicles in the
 * overlay) leaked two render-target textures and a geometry on the GPU.
 */
export default function ContactShadows({
  scale = 10,
  frames = Infinity,
  opacity = 1,
  blur = 1,
  far = 10,
  resolution = 512,
  color = "#000000",
  ...props
}: ContactShadowsProps) {
  const ref = useRef<Group>(null);
  const shadowCamera = useRef<OrthographicCamera>(null);
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const width = Array.isArray(scale) ? scale[0] : scale;
  const height = Array.isArray(scale) ? scale[1] : scale;

  const r = useMemo(() => {
    const renderTarget = new WebGLRenderTarget(resolution, resolution);
    const renderTargetBlur = new WebGLRenderTarget(resolution, resolution);
    renderTargetBlur.texture.generateMipmaps = renderTarget.texture.generateMipmaps = false;
    const planeGeometry = new PlaneGeometry(width, height).rotateX(Math.PI / 2);
    const blurPlane = new Mesh(planeGeometry);
    const depthMaterial = new MeshDepthMaterial();
    depthMaterial.depthTest = depthMaterial.depthWrite = false;
    depthMaterial.onBeforeCompile = (shader) => {
      shader.uniforms = { ...shader.uniforms, ucolor: { value: new Color(color) } };
      shader.fragmentShader = shader.fragmentShader.replace("void main() {", "uniform vec3 ucolor;\n           void main() {\n          ");
      shader.fragmentShader = shader.fragmentShader.replace(
        "vec4( vec3( 1.0 - fragCoordZ ), opacity );",
        "vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );",
      );
    };
    const horizontalBlurMaterial = new ShaderMaterial(HorizontalBlurShader);
    const verticalBlurMaterial = new ShaderMaterial(VerticalBlurShader);
    verticalBlurMaterial.depthTest = horizontalBlurMaterial.depthTest = false;
    return { renderTarget, renderTargetBlur, planeGeometry, blurPlane, depthMaterial, horizontalBlurMaterial, verticalBlurMaterial };
  }, [resolution, width, height, color]);

  // Owned resources: released when replaced or unmounted.
  useEffect(
    () => () => {
      r.renderTarget.dispose();
      r.renderTargetBlur.dispose();
      r.planeGeometry.dispose();
      r.depthMaterial.dispose();
      r.horizontalBlurMaterial.dispose();
      r.verticalBlurMaterial.dispose();
    },
    [r],
  );

  const blurShadows = (amount: number) => {
    const camera = shadowCamera.current;
    if (!camera) return;
    r.blurPlane.visible = true;
    r.blurPlane.material = r.horizontalBlurMaterial;
    r.horizontalBlurMaterial.uniforms.tDiffuse.value = r.renderTarget.texture;
    r.horizontalBlurMaterial.uniforms.h.value = amount / 256;
    gl.setRenderTarget(r.renderTargetBlur);
    gl.render(r.blurPlane, camera);
    r.blurPlane.material = r.verticalBlurMaterial;
    r.verticalBlurMaterial.uniforms.tDiffuse.value = r.renderTargetBlur.texture;
    r.verticalBlurMaterial.uniforms.v.value = amount / 256;
    gl.setRenderTarget(r.renderTarget);
    gl.render(r.blurPlane, camera);
    r.blurPlane.visible = false;
  };

  const rendered = useRef(0);
  useEffect(() => {
    rendered.current = 0; // new resources: render them again
  }, [r]);
  useFrame(() => {
    const camera = shadowCamera.current;
    const group = ref.current;
    if (!camera || !group || (frames !== Infinity && rendered.current >= frames)) return;
    rendered.current++;
    const background = scene.background;
    const override = scene.overrideMaterial;
    group.visible = false;
    scene.background = null;
    scene.overrideMaterial = r.depthMaterial;
    gl.setRenderTarget(r.renderTarget);
    gl.render(scene, camera);
    blurShadows(blur);
    blurShadows(blur * 0.4); // drei's `smooth` (default true)
    gl.setRenderTarget(null);
    group.visible = true;
    scene.overrideMaterial = override;
    scene.background = background;
  });

  return (
    <group rotation-x={Math.PI / 2} {...props} ref={ref}>
      <mesh geometry={r.planeGeometry} scale={[1, -1, 1]} rotation={[-Math.PI / 2, 0, 0]} dispose={null}>
        <meshBasicMaterial transparent map={r.renderTarget.texture} opacity={opacity} depthWrite={false} />
      </mesh>
      <orthographicCamera ref={shadowCamera} args={[-width / 2, width / 2, height / 2, -height / 2, 0, far]} />
    </group>
  );
}
