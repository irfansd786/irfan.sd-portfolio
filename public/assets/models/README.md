# 3D Model Assets

Place your GLB/GLTF model file here (for example `gun-placeholder.glb`), then open `src/data/assets.ts` and set:

```ts
models: {
  skillsGunModel: '/assets/models/gun-placeholder.glb',
  skillsGunModelEnabled: true,
}
```

The `Gun3DSceneCanvas` component in `src/components/skills/Gun3DSceneCanvas.tsx` is pre-configured with studio lighting, transparent canvas alpha, OrbitControls, and a `useGLTF` loader slot.
