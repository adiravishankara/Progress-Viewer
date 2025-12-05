import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Stage } from '@shared/schema';

interface ModelViewerProps {
  stage: Stage | null;
  isVisible: boolean;
}

export function ModelViewer({ stage, isVisible }: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    model: THREE.Group | null;
    animationId: number | null;
  } | null>(null);

  const cleanupModel = useCallback(() => {
    if (sceneRef.current?.model) {
      sceneRef.current.scene.remove(sceneRef.current.model);
      sceneRef.current.model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach(m => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
      sceneRef.current.model = null;
    }
  }, []);

  const loadModel = useCallback(async (url: string) => {
    if (!sceneRef.current) return;

    cleanupModel();

    const loader = new GLTFLoader();
    
    try {
      const gltf = await new Promise<any>((resolve, reject) => {
        loader.load(url, resolve, undefined, reject);
      });

      if (!sceneRef.current) return;

      const model = gltf.scene;
      
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      
      model.position.sub(center);
      
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 10 / maxDim;
      model.scale.setScalar(scale);

      sceneRef.current.scene.add(model);
      sceneRef.current.model = model;

      sceneRef.current.camera.position.set(15, 10, 15);
      sceneRef.current.controls.target.set(0, 0, 0);
      sceneRef.current.controls.update();
    } catch (error) {
      console.error('Failed to load 3D model:', error);
    }
  }, [cleanupModel]);

  useEffect(() => {
    if (!containerRef.current || sceneRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(15, 10, 15);

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 100;
    controls.maxPolarAngle = Math.PI / 2;
    controls.target.set(0, 0, 0);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x545454, 0.4);
    scene.add(hemisphereLight);

    const gridHelper = new THREE.GridHelper(50, 50, 0x888888, 0x444444);
    gridHelper.position.y = -0.01;
    scene.add(gridHelper);

    let animationId: number | null = null;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    sceneRef.current = {
      scene,
      camera,
      renderer,
      controls,
      model: null,
      animationId,
    };

    const handleResize = () => {
      if (!containerRef.current || !sceneRef.current) return;
      
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      
      sceneRef.current.camera.aspect = width / height;
      sceneRef.current.camera.updateProjectionMatrix();
      sceneRef.current.renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      
      cleanupModel();
      
      if (sceneRef.current) {
        sceneRef.current.renderer.dispose();
        sceneRef.current.controls.dispose();
        container.removeChild(sceneRef.current.renderer.domElement);
        sceneRef.current = null;
      }
    };
  }, [cleanupModel]);

  useEffect(() => {
    if (!stage?.modelUrl) {
      cleanupModel();
      return;
    }

    loadModel(stage.modelUrl);
  }, [stage?.modelUrl, loadModel, cleanupModel]);

  if (!isVisible || !stage?.modelUrl) {
    return null;
  }

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 pt-14 pb-36 pointer-events-auto z-5"
      style={{ background: 'transparent' }}
      data-testid="model-viewer"
    />
  );
}
