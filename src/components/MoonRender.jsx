import React, { useState } from "react";
import styled from "styled-components";

// Renders the moon phase from space-api data: a NASA LRO full-moon texture
// (public/moon.webp, public domain) with the unlit part shaded in SVG.
// (NASA SVS no longer allows hotlinking its Dial-a-Moon frames.)

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  aspect-ratio: 1;
  user-select: none;
`;

const Disc = styled.div`
  position: relative;
  width: ${(props) => props.$size};
  height: ${(props) => props.$size};
  border-radius: 50%;
  overflow: hidden;
  background: ${(props) => props.$placeholder};
`;

const Texture = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: ${(props) => (props.$isLoaded ? 1 : 0)};
  transition: opacity 0.2s ease-out;
`;

const Shadow = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
`;

// Path of the unlit region for a moon of radius r with the bright limb on the right.
// `fraction` is the illuminated fraction (0..1).
function shadowPath(fraction, r) {
  const rx = r * Math.abs(1 - 2 * fraction);
  const sweep = fraction < 0.5 ? 0 : 1;
  return `M0,${-r} A${r},${r} 0 0 0 0,${r} A${rx},${r} 0 0 ${sweep} 0,${-r} Z`;
}

function MoonRender({ fraction, brightLimbAngle, size = "80%", placeholder }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const ready = fraction !== undefined && fraction !== null;
  const r = 50;
  // brightLimbAngle is measured eastward (counter-clockwise, north up) from north;
  // the path's bright limb points right, i.e. 90° clockwise from north.
  const rotation = ready ? -brightLimbAngle - 90 : 0;

  return (
    <Container>
      <Disc $size={size} $placeholder={placeholder}>
        <Texture
          src="/moon.webp"
          alt="Current moon phase"
          onLoad={() => setIsLoaded(true)}
          $isLoaded={isLoaded && ready}
        />
        {ready && (
          <Shadow viewBox="-50 -50 100 100" aria-hidden="true">
            <defs>
              <filter id="moon-terminator" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.2" />
              </filter>
            </defs>
            <path
              d={shadowPath(fraction, r + 2)}
              transform={`rotate(${rotation})`}
              fill="#000"
              fillOpacity="0.93"
              filter="url(#moon-terminator)"
            />
          </Shadow>
        )}
      </Disc>
    </Container>
  );
}

export default MoonRender;
