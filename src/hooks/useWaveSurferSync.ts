import { useEffect } from 'react';
import WaveSurfer from 'wavesurfer.js';

export function useWaveSurferSync(
  ws: WaveSurfer | null,
  containerRef: React.RefObject<HTMLElement>,
  contentRef: React.RefObject<HTMLElement>
) {
  useEffect(() => {
    if (!ws || !containerRef.current) return;
    
    let animationFrameId: number;
    let lastWidth = 0;
    let lastScroll = -1;
    
    // WaveSurfer 7 wraps everything in a shadow DOM. 
    // The wrapper we get from getWrapper() is the scrollable container.
    // The only bulletproof way to sync width/scroll from its internal canvas 
    // across all edge cases (zoom, initial load, window resize, flexbox updates)
    // is to poll it during active updates or via requestAnimationFrame.
    const syncLoop = () => {
      try {
        const wrapper = ws.getWrapper();
        if (!wrapper) return;
        
        const currentWidth = wrapper.scrollWidth;
        const currentScroll = wrapper.scrollLeft;
        
        // Sync width
        if (contentRef.current && currentWidth !== lastWidth && currentWidth > 0) {
          contentRef.current.style.width = `${currentWidth}px`;
          lastWidth = currentWidth;
        }
        
        // Sync scroll
        if (containerRef.current && currentScroll !== lastScroll) {
          containerRef.current.scrollLeft = currentScroll;
          lastScroll = currentScroll;
        }
      } catch (e) {
        // Ignore errors if wrapper is destroyed
      }
      
      animationFrameId = requestAnimationFrame(syncLoop);
    };
    
    // Start the sync loop
    animationFrameId = requestAnimationFrame(syncLoop);
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [ws, containerRef, contentRef]);
}
