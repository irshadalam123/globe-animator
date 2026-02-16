import React, { useEffect, useRef, useState } from "react";
import { generateGreatCirclePoints } from "../utils/greatCircle";

interface RoutePath2DProps {
  start: { lat: number; lng: number } | null;
  end: { lat: number; lng: number } | null;
  animate: boolean;
  routeDrawDuration?: number;
  glowEnabled?: boolean;
}

const projectPoint = (lon: number, lat: number): [number, number] => {
  const x = ((lon + 180) / 360) * 960;
  const y = ((90 - lat) / 180) * 480;
  return [x, y];
};

export const RoutePath2D: React.FC<RoutePath2DProps> = ({
  start,
  end,
  animate,
  routeDrawDuration = 3000,
  glowEnabled = true,
}) => {
  const glowPathRef = useRef<SVGPathElement>(null);
  const mainPathRef = useRef<SVGPathElement>(null);
  const [pathLength, setPathLength] = useState(0);

  if (!start || !end) {
    return null;
  }

  const points = generateGreatCirclePoints(start, end, 100);
  const pathData = points
    .map((point, idx) => {
      const [x, y] = projectPoint(point.lng, point.lat);
      return idx === 0 ? `M${x},${y}` : `L${x},${y}`;
    })
    .join(" ");

  useEffect(() => {
    if (mainPathRef.current) {
      const length = mainPathRef.current.getTotalLength();
      setPathLength(length);
    }
  }, [pathData]);

  useEffect(() => {
    if (!mainPathRef.current || pathLength === 0) return;

    if (animate) {
      if (glowEnabled && glowPathRef.current) {
        glowPathRef.current.style.strokeDasharray = `${pathLength}`;
        glowPathRef.current.style.strokeDashoffset = `${pathLength}`;
        glowPathRef.current.style.transition = "none";
        glowPathRef.current.style.opacity = "0";
      }

      mainPathRef.current.style.strokeDasharray = `${pathLength}`;
      mainPathRef.current.style.strokeDashoffset = `${pathLength}`;
      mainPathRef.current.style.transition = "none";

      requestAnimationFrame(() => {
        if (mainPathRef.current) {
          const durationSeconds = routeDrawDuration / 1000;
          
          if (glowEnabled && glowPathRef.current) {
            glowPathRef.current.style.transition =
              `stroke-dashoffset ${durationSeconds}s ease-in-out, opacity 0.5s ease-in 0.3s`;
            glowPathRef.current.style.strokeDashoffset = "0";
            glowPathRef.current.style.opacity = "0.6";
          }

          mainPathRef.current.style.transition =
            `stroke-dashoffset ${durationSeconds}s ease-in-out`;
          mainPathRef.current.style.strokeDashoffset = "0";
        }
      });
    } else {
      if (glowEnabled && glowPathRef.current) {
        glowPathRef.current.style.transition = "none";
        glowPathRef.current.style.strokeDashoffset = `${pathLength}`;
        glowPathRef.current.style.opacity = "0";
      }

      mainPathRef.current.style.transition = "none";
      mainPathRef.current.style.strokeDashoffset = `${pathLength}`;
    }
  }, [animate, pathLength, glowEnabled, routeDrawDuration]);

  return (
    <g>
      <defs>
        <filter
          id="routeGlow"
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="0 0 0.4 0 0
                    0 0 0.6 0 0
                    0 0 1 0 0
                    0 0 0 0.8 0"
            result="coloredBlur"
          />
          <feGaussianBlur stdDeviation="2" in="coloredBlur" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
          </feMerge>
        </filter>
        <filter
          id="routeMotionBlur"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur stdDeviation="1.5" result="motionBlur" />
          <feOffset dx="0.5" dy="0" in="motionBlur" result="offsetBlur" />
          <feMerge>
            <feMergeNode in="offsetBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {glowEnabled && (
        <path
          ref={glowPathRef}
          d={pathData}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="5"
          filter="url(#routeGlow)"
          style={{
            strokeDasharray: pathLength,
            strokeDashoffset: pathLength,
            opacity: 0,
          }}
        />
      )}
      <path
        ref={mainPathRef}
        d={pathData}
        fill="none"
        stroke="#3b82f6"
        strokeWidth="3"
        filter={glowEnabled ? "url(#routeMotionBlur)" : undefined}
        style={{
          strokeDasharray: pathLength,
          strokeDashoffset: pathLength,
        }}
      />
    </g>
  );
};
