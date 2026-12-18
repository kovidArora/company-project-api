import { useLayoutEffect, useRef, useState } from 'react';

export default function SlidingPillGroup({ options, value, onChange, ariaLabel }) {
  const containerRef = useRef(null);
  const buttonRefs = useRef({});
  const [bubbleStyle, setBubbleStyle] = useState({ left: 0, width: 0, ready: false });
  const [isMorphing, setIsMorphing] = useState(false);

  useLayoutEffect(() => {
    const updateBubble = () => {
      const activeBtn = buttonRefs.current[value];
      if (!activeBtn) return;
      setBubbleStyle({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
        ready: true,
      });
    };

    updateBubble();
    setIsMorphing(true);
    const timer = setTimeout(() => setIsMorphing(false), 320);

    window.addEventListener('resize', updateBubble);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateBubble);
    };
  }, [value, options]);

  return (
    <div className="dark-pill-track" ref={containerRef} role="group" aria-label={ariaLabel}>
      {bubbleStyle.ready && (
        <span
          className={`white-bubble ${isMorphing ? 'morphing' : ''}`}
          style={{
            width: `${bubbleStyle.width}px`,
            transform: `translateX(${bubbleStyle.left}px)`,
          }}
          aria-hidden="true"
        />
      )}

      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              if (el) buttonRefs.current[opt.value] = el;
            }}
            type="button"
            className={`pill-btn ${active ? 'active' : ''}`}
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
