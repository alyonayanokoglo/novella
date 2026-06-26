import { useCallback, useEffect, useRef } from 'react';

const OFFICE_MUSIC_SRC = '/audio/office.mp3';
const DEFAULT_VOLUME = 0.3;

export function useBackgroundMusic(src = OFFICE_MUSIC_SRC, volume = DEFAULT_VOLUME) {
  const audioRef = useRef(null);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = volume;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      isPlayingRef.current = false;
    };
  }, [src, volume]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || isPlayingRef.current) {
      return;
    }

    isPlayingRef.current = true;
    audio.play().catch(() => {
      isPlayingRef.current = false;
    });
  }, []);

  return { play };
}
