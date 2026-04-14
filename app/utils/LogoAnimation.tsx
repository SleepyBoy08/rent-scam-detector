// not in use yet

import { useState } from "react";

export default function AnimatedLogo() {
  const [done, setDone] = useState(false);

  return (
    <>
      {!done && (
        <video
          src="/intro.mp4"
          autoPlay
          muted
          playsInline
          onEnded={() => setDone(true)}
          style={{ width: 120, height: 120 }}
        />
      )}

      {done && (
        <picture>
          <source srcSet="/Logo.svg" type="image/svg+xml" />
          <img src="/Logo.png" alt="Logo" width={120} height={120} />
        </picture>
      )}
    </>
  );
}
