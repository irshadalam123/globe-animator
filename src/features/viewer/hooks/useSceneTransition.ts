import { useState, useCallback } from 'react';

type Scene = '2d' | '3d';

export const useSceneTransition = () => {
  const [activeScene, setActiveScene] = useState<Scene>('3d');

  const switchScene = useCallback((scene: Scene) => {
    setActiveScene(scene);
  }, []);

  return {
    activeScene,
    switchScene,
  };
};