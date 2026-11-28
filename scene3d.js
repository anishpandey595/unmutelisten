/**
 * Unmute — 3D Ambient Breathing Orb & Dust Particles (Three.js)
 * --------------------------------------------------------------------------
 * - Non-blocking: dynamically loads Three.js from jsDelivr while keeping the
 *   2D CSS ambient gradient active until WebGL is ready
 * - Organic translucent morphing orb expanding/contracting on a calm 4s rhythm
 * - Soft floating dust particles reacting subtly to cursor / touch movement
 * - Pauses rendering automatically when hero leaves viewport or tab is hidden
 * - Falls back gracefully to the 2D CSS ambient gradient if WebGL fails,
 *   Three.js CDN is unreachable, hardware is low-end, or reduced motion is set
 */
(function initUnmuteScene() {
  const THREE_CDN_URL = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
  const hero = document.getElementById('hero');
  const canvas = document.getElementById('heroCanvas');
  const fallbackEl = document.getElementById('heroFallback');

  if (!hero || !canvas || !fallbackEl) return;

  const activateFallback = () => {
    fallbackEl.classList.add('is-fallback-active');
    canvas.classList.remove('is-ready');
  };

  // Start with graceful 2D ambient gradient immediately until 3D scene is ready
  activateFallback();

  // Respect accessibility & low-end device constraints
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isLowEndDevice =
    (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) ||
    (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2);

  if (reducedMotionQuery.matches || isLowEndDevice) {
    return;
  }

  function startThreeScene() {
    if (typeof window.THREE === 'undefined' || reducedMotionQuery.matches) {
      activateFallback();
      return;
    }

    let renderer;
    try {
      renderer = new window.THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch (_err) {
      activateFallback();
      return;
    }

    if (!renderer || !renderer.getContext()) {
      activateFallback();
      return;
    }

    const THREE_NS = window.THREE;
    const scene = new THREE_NS.Scene();
    const camera = new THREE_NS.PerspectiveCamera(42, 1, 0.1, 40);
    camera.position.set(0, 0, 5.4);

    const isDarkInitial = document.documentElement.getAttribute('data-theme') === 'dark';

    const getPalette = (isDark) =>
      isDark
        ? {
            core: new THREE_NS.Color('#275E68'),
            rim: new THREE_NS.Color('#8ED6CC'),
            glow: new THREE_NS.Color('#4A938A'),
            particles: new THREE_NS.Color('#A7E8DF'),
            orbAlpha: 0.56,
            particleOpacity: 0.42,
          }
        : {
            core: new THREE_NS.Color('#2E6E78'),
            rim: new THREE_NS.Color('#7BB7AE'),
            glow: new THREE_NS.Color('#CBE6E1'),
            particles: new THREE_NS.Color('#3B7A75'),
            orbAlpha: 0.42,
            particleOpacity: 0.34,
          };

    let palette = getPalette(isDarkInitial);

    // ===== MORPHING BREATHING ORB SHADER =====
    const orbUniforms = {
      uTime: { value: 0 },
      uBreath: { value: 0 },
      uCoreColor: { value: palette.core.clone() },
      uRimColor: { value: palette.rim.clone() },
      uGlowColor: { value: palette.glow.clone() },
      uAlpha: { value: palette.orbAlpha },
    };

    const orbMaterial = new THREE_NS.ShaderMaterial({
      uniforms: orbUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        uniform float uTime;
        uniform float uBreath;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying float vWave;

        void main() {
          vec3 p = position;
          float t = uTime * 0.55;

          // Smooth layered organic displacement
          float w1 = sin(p.x * 2.1 + t) * cos(p.y * 1.9 - t * 0.8);
          float w2 = sin(p.z * 2.4 - t * 0.7) * cos(p.x * 1.6 + t * 0.6);
          float wave = (w1 + w2) * 0.085;

          // Calm 4-second inhale / 4-second exhale breathing expansion
          float scale = 1.0 + uBreath * 0.11;
          vec3 displaced = normal * (length(p) * scale + wave);

          vWave = wave;
          vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uCoreColor;
        uniform vec3 uRimColor;
        uniform vec3 uGlowColor;
        uniform float uAlpha;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying float vWave;

        void main() {
          float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.2);

          vec3 color = mix(uCoreColor, uRimColor, fresnel * 0.88 + (vWave + 0.1) * 1.2);
          color = mix(color, uGlowColor, fresnel * 0.35);

          float alpha = mix(uAlpha * 0.38, uAlpha, fresnel);
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });

    const orbGeometry = new THREE_NS.IcosahedronGeometry(1.42, 4);
    const orbMesh = new THREE_NS.Mesh(orbGeometry, orbMaterial);
    scene.add(orbMesh);

    // ===== SOFT FLOATING DUST PARTICLES =====
    const particleCount = 84;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.2 - 0.5;
      speeds[i] = 0.08 + Math.random() * 0.14;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const particleGeo = new THREE_NS.BufferGeometry();
    particleGeo.setAttribute('position', new THREE_NS.BufferAttribute(positions, 3));

    const particleMat = new THREE_NS.ShaderMaterial({
      uniforms: {
        uColor: { value: palette.particles.clone() },
        uOpacity: { value: palette.particleOpacity },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        uniform float uPixelRatio;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = (18.0 * uPixelRatio) / max(-mvPosition.z, 1.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          float softCircle = smoothstep(0.5, 0.08, dist);
          gl_FragColor = vec4(uColor, softCircle * uOpacity);
        }
      `,
    });

    const particles = new THREE_NS.Points(particleGeo, particleMat);
    scene.add(particles);

    // ===== RESPONSIVE SIZING & PLACEMENT =====
    const resize = () => {
      const width = hero.clientWidth || window.innerWidth;
      const height = hero.clientHeight || 520;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      particleMat.uniforms.uPixelRatio.value = dpr;

      if (width >= 768) {
        orbMesh.position.set(1.55, 0.05, 0);
        orbMesh.scale.setScalar(1.02);
      } else {
        orbMesh.position.set(0.35, -0.1, -0.4);
        orbMesh.scale.setScalar(0.84);
      }
    };

    resize();
    fallbackEl.classList.remove('is-fallback-active');
    canvas.classList.add('is-ready');

    // ===== CURSOR / TOUCH PARALLAX =====
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const updatePointer = (clientX, clientY) => {
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.targetX = ((clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((clientY - rect.top) / rect.height - 0.5) * 2;
    };

    hero.addEventListener('pointermove', (e) => updatePointer(e.clientX, e.clientY), { passive: true });
    hero.addEventListener(
      'pointerleave',
      () => {
        pointer.targetX = 0;
        pointer.targetY = 0;
      },
      { passive: true }
    );

    // ===== ANIMATION LOOP WITH VISIBILITY + INTERSECTION PAUSE =====
    let rafId = null;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let lastNow = performance.now();
    let elapsed = 0;

    const tick = (now) => {
      rafId = null;
      if (!isHeroVisible || !isTabVisible || reducedMotionQuery.matches) return;

      const dt = Math.min((now - lastNow) * 0.001, 0.1);
      lastNow = now;
      elapsed += dt;

      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      const breath = Math.sin(elapsed * (Math.PI / 4));
      orbUniforms.uTime.value = elapsed;
      orbUniforms.uBreath.value = breath;

      orbMesh.rotation.y = elapsed * 0.12 + pointer.x * 0.28;
      orbMesh.rotation.x = Math.sin(elapsed * 0.18) * 0.14 - pointer.y * 0.22;

      const posAttr = particleGeo.getAttribute('position');
      const arr = posAttr.array;
      for (let i = 0; i < particleCount; i++) {
        const idx = i * 3;
        arr[idx + 1] += speeds[i] * dt;
        arr[idx] += Math.sin(elapsed * 0.35 + phases[i]) * 0.0012;
        if (arr[idx + 1] > 2.7) {
          arr[idx + 1] = -2.7;
        }
      }
      posAttr.needsUpdate = true;

      particles.rotation.y = pointer.x * 0.08;
      particles.rotation.x = -pointer.y * 0.06;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (isHeroVisible && isTabVisible && !reducedMotionQuery.matches) {
        if (rafId === null) {
          lastNow = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isHeroVisible = entry.isIntersecting;
            syncLoop();
          });
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(hero);
    }

    document.addEventListener('visibilitychange', () => {
      isTabVisible = !document.hidden;
      syncLoop();
    });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', (e) => {
        if (e.matches) {
          activateFallback();
        }
        syncLoop();
      });
    }

    window.addEventListener('resize', resize, { passive: true });

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      activateFallback();
    });

    window.UnmuteScene = {
      setTheme(isDark) {
        palette = getPalette(isDark);
        orbUniforms.uCoreColor.value.copy(palette.core);
        orbUniforms.uRimColor.value.copy(palette.rim);
        orbUniforms.uGlowColor.value.copy(palette.glow);
        orbUniforms.uAlpha.value = palette.orbAlpha;
        particleMat.uniforms.uColor.value.copy(palette.particles);
        particleMat.uniforms.uOpacity.value = palette.particleOpacity;
        if (isHeroVisible && isTabVisible) {
          renderer.render(scene, camera);
        }
      },
    };

    syncLoop();
  }

  if (typeof window.THREE !== 'undefined') {
    startThreeScene();
  } else {
    const script = document.createElement('script');
    script.src = THREE_CDN_URL;
    script.async = true;
    script.onload = startThreeScene;
    script.onerror = activateFallback;
    document.head.appendChild(script);
  }
})();
