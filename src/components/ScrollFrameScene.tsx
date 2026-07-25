import React, { useEffect, useRef } from 'react';
import { FrameSequencePlayer } from '../animation/frameSequence';

interface ScrollFrameSceneProps {
  children: React.ReactNode;
  ariaLabel?: string;
}

export const ScrollFrameScene: React.FC<ScrollFrameSceneProps> = ({
  children,
  ariaLabel = 'Where curiosity becomes innovation',
}) => {
  const storyRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const loaderProgressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const story = storyRef.current;
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    const loader = loaderRef.current;
    const loaderProgress = loaderProgressRef.current;
    if (!story || !sticky || !canvas || !loader || !loaderProgress) return;

    const player = new FrameSequencePlayer({ story, sticky, canvas, loader, loaderProgress });
    void player.initialize().catch((error: unknown) => {
      console.error(error);
      story.dataset.animationError = 'true';
      loaderProgress.style.transform = 'scaleX(1)';
    });

    return () => player.destroy();
  }, []);

  return (
    <section ref={storyRef} className="scroll-story" aria-label={ariaLabel}>
      <div ref={stickyRef} className="scroll-story__sticky">
        <canvas ref={canvasRef} className="scroll-story__canvas" aria-hidden="true" />
        <div className="scroll-story__global-veil" aria-hidden="true" />
        <div
          ref={loaderRef}
          className="scroll-story__loader"
          role="progressbar"
          aria-label="Loading animation frames"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <span ref={loaderProgressRef} className="scroll-story__loader-progress" />
        </div>
      </div>
      <div className="scroll-story__chapters">{children}</div>
    </section>
  );
};
