import { useEffect, useRef } from "react";

export default function CursorGlow() {
  const trailRef = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const trailPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const trail = trailRef.current;

    const onMove = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
    };

    const animate = () => {
      trailPos.current.x += (pos.current.x - trailPos.current.x) * 0.06;
      trailPos.current.y += (pos.current.y - trailPos.current.y) * 0.06;
      trail.style.transform = `translate(${trailPos.current.x - 150}px, ${trailPos.current.y - 150}px)`;
      requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove);
    animate();
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <>
      <style>{`
        body { cursor: default; }
        .cursor-aura {
          position: fixed;
          top: 0; left: 0;
          width: 300px; height: 300px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0, 180, 255, 0.04) 0%, transparent 70%);
          pointer-events: none;
          z-index: 99999;
          mix-blend-mode: screen;
          will-change: transform;
        }
      `}</style>
      <div className="cursor-aura" ref={trailRef} />
    </>
  );
}