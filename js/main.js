/* =============================================================================
   VIGAM LABS — Panoramic Dense ASCII Ocean & Minimalist UI
   Authentic Dieter Rams / Bell Labs Mathematical Cybernetics
   Pure Monospaced Hydrodynamic Surface | 60 FPS Canvas | Zero Bloat
   ============================================================================= */

(function () {
  'use strict';

  /* -------------------------------------------------------------------------
     1. PANORAMIC DENSE ASCII OCEAN ENGINE
     Trochoidal Gerstner Swells · Cross-Sea Interference · Braun Orange Foam
     ------------------------------------------------------------------------- */
  var canvas = document.getElementById('ocean-canvas');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;

    // Typography ramp: 11 distinct levels from trough void to peak foam
    var GLYPHS = [' ', '·', ':', '-', '~', '=', '+', '*', '#', '%', '@'];

    // Grid configuration
    var cellW = 7.0;  // Fixed character cell width in CSS px
    var cellH = 11.0; // Fixed character cell height in CSS px
    var width = 0;
    var height = 0;

    // Pointer physics & wake simulation
    var pointer = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      isHovered: false,
      isDragging: false,
      tiltX: 0,
      tiltY: 0
    };

    // Expanding capillary circular ripples triggered by click or wake
    var ripples = [];

    function triggerRipple(x, y, maxR) {
      ripples.push({
        x: x,
        y: y,
        radius: 0,
        speed: 180,
        maxRadius: maxR || 220,
        strength: 1.0
      });
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;

      if (width === 0 || height === 0) return;

      var isMobile = width <= 768;
      // Cap DPR to 1.5 on mobile to avoid GPU bandwidth thrashing while keeping crisp detail
      var effectiveDpr = isMobile ? Math.min(dpr, 1.5) : Math.min(dpr, 2);

      cellW = isMobile ? 5.5 : 7.0;
      cellH = isMobile ? 8.6 : 11.0;

      canvas.width = Math.round(width * effectiveDpr);
      canvas.height = Math.round(height * effectiveDpr);
      ctx.setTransform(effectiveDpr, 0, 0, effectiveDpr, 0, 0);
    }

    // Visibility-aware execution: pause canvas when scrolled out of view to free 100% CPU
    var isOceanVisible = true;
    if ('IntersectionObserver' in window) {
      var oceanObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          isOceanVisible = entry.isIntersecting;
        });
      }, { threshold: 0.05 });
      oceanObserver.observe(canvas);
    }

    window.addEventListener('resize', resize);
    resize();

    // Pointer event listeners (desktop only; mobile allows native unhindered touch scrolling)
    canvas.addEventListener('pointerenter', function () {
      if (width <= 768) return;
      pointer.isHovered = true;
    });

    canvas.addEventListener('pointerleave', function () {
      pointer.isHovered = false;
      pointer.isDragging = false;
      pointer.targetX = -1000;
      pointer.targetY = -1000;
    });

    canvas.addEventListener('pointerdown', function (e) {
      if (width <= 768) return;
      pointer.isDragging = true;
      var rect = canvas.getBoundingClientRect();
      var px = e.clientX - rect.left;
      var py = e.clientY - rect.top;
      triggerRipple(px, py, 260);
    });

    canvas.addEventListener('pointerup', function () {
      pointer.isDragging = false;
    });

    canvas.addEventListener('pointercancel', function () {
      pointer.isDragging = false;
    });

    canvas.addEventListener('pointermove', function (e) {
      if (width <= 768) return;
      var rect = canvas.getBoundingClientRect();
      pointer.targetX = e.clientX - rect.left;
      pointer.targetY = e.clientY - rect.top;

      if (pointer.isDragging) {
        var dx = (e.clientX - rect.left) / rect.width - 0.5;
        var dy = (e.clientY - rect.top) / rect.height - 0.5;
        pointer.tiltX = dx * 0.45;
        pointer.tiltY = dy * 0.45;
      }
    });

    // Keyboard trigger (Spacebar creates sonic depth ripple)
    window.addEventListener('keydown', function (e) {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        triggerRipple(width * 0.65, height * 0.5, 260);
      }
    });

    // -------------------------------------------------------------------------
    // Core Hydrodynamic Wave Field Simulation Loop
    // -------------------------------------------------------------------------
    var lastTimestamp = performance.now();

    function renderOceanFrame(now) {
      if (!isOceanVisible) {
        requestAnimationFrame(renderOceanFrame);
        return;
      }

      var dt = (now - lastTimestamp) * 0.001;
      if (dt > 0.1) dt = 0.1;
      lastTimestamp = now;

      // Pointer spring easing
      pointer.x += (pointer.targetX - pointer.x) * 0.16;
      pointer.y += (pointer.targetY - pointer.y) * 0.16;

      // Natural decay of tilt
      if (!pointer.isDragging) {
        pointer.tiltX *= 0.94;
        pointer.tiltY *= 0.94;
      }

      // Update expanding capillary ripples
      for (var rIdx = ripples.length - 1; rIdx >= 0; rIdx--) {
        var rip = ripples[rIdx];
        rip.radius += rip.speed * dt;
        rip.strength *= 0.985;
        if (rip.radius >= rip.maxRadius || rip.strength < 0.03) {
          ripples.splice(rIdx, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      if (width === 0 || height === 0) {
        requestAnimationFrame(renderOceanFrame);
        return;
      }

      var cols = Math.floor(width / cellW);
      var rows = Math.floor(height / cellH);
      var time = now * 0.0016;

      var isMobile = width <= 768;
      var fontSize = isMobile ? '7.5px' : '10.5px';
      ctx.font = '500 ' + fontSize + ' "JetBrains Mono", Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Wave constants (Rolling Swells preset)
      var k1 = 0.12, k2 = 0.09, k3 = 0.22;
      var spd1 = 1.3, spd2 = 0.95, spd3 = 1.8;

      // Static style cache to avoid garbage collection and string allocation overhead
      var activeStyle = null;
      var STYLE_ORANGE = 'rgba(217, 78, 31, 0.95)';
      var STYLE_DARK   = 'rgba(28, 28, 28, 0.90)';
      var STYLE_MID    = 'rgba(69, 67, 62, 0.75)';
      var STYLE_FAINT  = 'rgba(142, 138, 131, 0.55)';

      for (var r = 0; r < rows; r++) {
        var py = r * cellH + cellH * 0.5;

        for (var c = 0; c < cols; c++) {
          var normX = c / (cols - 1);
          var px = c * cellW + cellW * 0.5;

          // Panoramic Text Clearance:
          // On desktop (width > 768), left side (normX < 0.38) is cleared so headline & copy sit in unblemished whitespace.
          // On mobile (width <= 768), ocean waterfall occupies full width with top gradient mask!
          var textClearance = 1.0;
          if (width > 768) {
            if (normX < 0.38) {
              continue;
            } else if (normX < 0.52) {
              textClearance = (normX - 0.38) / 0.14;
            }
          }

          var normH;
          var normY = r / (rows - 1);
          if (isMobile) {
            // Downward ASCII Waterfall Simulation
            var dropSpd = 3.8;
            // Downward streaming ribbon cascade with horizontal oscillation
            var stream1 = Math.sin(r * 0.22 - time * dropSpd + Math.cos(c * 0.30) * 0.9);
            // Secondary accelerating torrent cross-stream
            var stream2 = Math.sin(r * 0.38 - time * (dropSpd * 1.35) + c * 0.16) * 0.65;
            // Vertical water curtain streaks
            var curtain = Math.sin(c * 0.48 + Math.sin(r * 0.08 - time * 1.2) * 0.8) * 0.45;
            // Fine droplet spray & turbulence
            var spray = Math.sin(r * 0.70 - time * 5.2 + c * 0.55) * 0.25;

            var rawH = stream1 * 0.9 + stream2 + curtain + spray;
            // Gravity acceleration: top is gentle streaming mist, bottom crashes in dense foam
            normH = (rawH + 1.8) / 3.6;
            normH = normH * (0.65 + normY * 0.55);
            normH = Math.max(0, Math.min(1, normH));
          } else {
            // Desktop Rolling Swells & Cross-Sea Gerstner Wave
            // 1. Primary Rolling Swell (Trochoidal wave sharpening)
            var u1 = (c * 0.8 + pointer.tiltX * 20) * k1 + (r * 1.2 + pointer.tiltY * 20) * k1 - time * spd1;
            var swell1 = Math.sin(u1) + 0.3 * Math.sin(2 * u1);

            // 2. Cross-Sea Harmonic (Diagonal interference wave)
            var u2 = (c * 1.1) * k2 - (r * 0.9) * k2 + time * spd2;
            var swell2 = Math.sin(u2) * 0.65;

            // 3. Capillary Chop & Wind Ripples
            var u3 = (c * 1.6) * k3 + (r * 1.8) * k3 - time * spd3;
            var chop = Math.sin(u3) * 0.25;

            // 4. Mouse Hydrodynamic Bow Wake
            var wakeBump = 0;
            if (pointer.isHovered) {
              var dxM = px - pointer.x;
              var dyM = py - pointer.y;
              var distM = Math.sqrt(dxM * dxM + dyM * dyM);
              if (distM < 64) {
                wakeBump = Math.cos(distM * 0.15 - time * 4) * Math.exp(-distM / 28) * 1.2;
              }
            }

            // 5. Sonic Depth Charge Ripple Interference
            var rippleBump = 0;
            for (var ripIdx = 0; ripIdx < ripples.length; ripIdx++) {
              var rip = ripples[ripIdx];
              var rx = px - rip.x;
              var ry = py - rip.y;
              var rDist = Math.sqrt(rx * rx + ry * ry);
              var diffR = Math.abs(rDist - rip.radius);
              if (diffR < 24) {
                rippleBump += Math.cos(diffR * 0.26) * (1 - diffR / 24) * rip.strength * 1.6;
              }
            }

            // Combined ocean surface height field
            var hTotal = swell1 * 1.0 + swell2 + chop + wakeBump + rippleBump;

            // Standard wave height spans roughly [-1.8, 1.8]
            normH = (hTotal + 1.8) / 3.6;
            normH = Math.max(0, Math.min(1, normH));
          }

          var charIdx = Math.floor(normH * (GLYPHS.length - 1));
          var ch = GLYPHS[charIdx];

          if (!ch || ch === ' ') continue;
          // In upper misty zone behind headline, cull faint dots to keep text pristine and eliminate draw overhead
          if (isMobile && normY < 0.38 && (ch === '·' || charIdx < 2)) continue;

          // Braun Specular Color Grading with batch-cached fillStyle
          var targetStyle;
          if (charIdx >= 9) {
            targetStyle = (textClearance === 1.0) ? STYLE_ORANGE : 'rgba(217, 78, 31, ' + (textClearance * 0.95).toFixed(2) + ')';
          } else if (charIdx >= 7) {
            targetStyle = (textClearance === 1.0) ? STYLE_DARK : 'rgba(28, 28, 28, ' + (textClearance * 0.90).toFixed(2) + ')';
          } else if (charIdx >= 4) {
            targetStyle = (textClearance === 1.0) ? STYLE_MID : 'rgba(69, 67, 62, ' + (textClearance * 0.75).toFixed(2) + ')';
          } else {
            targetStyle = (textClearance === 1.0) ? STYLE_FAINT : 'rgba(142, 138, 131, ' + (textClearance * 0.55).toFixed(2) + ')';
          }

          if (targetStyle !== activeStyle) {
            ctx.fillStyle = targetStyle;
            activeStyle = targetStyle;
          }

          ctx.fillText(ch, px, py);
        }
      }

      requestAnimationFrame(renderOceanFrame);
    }

    requestAnimationFrame(renderOceanFrame);
  }

  /* -------------------------------------------------------------------------
     2. LIGHT-MODE KLANG IMAGE CAROUSEL
     ------------------------------------------------------------------------- */
  document.querySelectorAll('.carousel').forEach(function (carouselEl) {
    var slides = carouselEl.querySelectorAll('.carousel-slide');
    var indicators = carouselEl.querySelectorAll('.indicator-btn');
    var captionEl = carouselEl.querySelector('.carousel-caption');
    var prevBtn = carouselEl.querySelector('#prev-slide, [data-carousel-prev]');
    var nextBtn = carouselEl.querySelector('#next-slide, [data-carousel-next]');
    var currentIndex = 0;

    function showSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;
      currentIndex = index;

      slides.forEach(function (slide, i) {
        var isActive = i === currentIndex;
        slide.classList.toggle('active', isActive);
      });

      indicators.forEach(function (btn, i) {
        var isActive = i === currentIndex;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      var currentSlide = slides[currentIndex];
      if (currentSlide && captionEl) {
        var captionText = currentSlide.getAttribute('data-caption');
        if (captionText) {
          captionEl.textContent = captionText;
        }
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        showSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        showSlide(currentIndex + 1);
      });
    }

    indicators.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-slide-index'), 10);
        if (!isNaN(idx)) {
          showSlide(idx);
        }
      });
    });

    // Touch swipe gestures
    var startTouchX = 0;
    var endTouchX = 0;

    carouselEl.addEventListener('touchstart', function (e) {
      startTouchX = e.changedTouches[0].screenX;
    }, { passive: true });

    carouselEl.addEventListener('touchend', function (e) {
      endTouchX = e.changedTouches[0].screenX;
      var diff = endTouchX - startTouchX;
      if (Math.abs(diff) > 40) {
        if (diff < 0) {
          showSlide(currentIndex + 1); // Swipe left
        } else {
          showSlide(currentIndex - 1); // Swipe right
        }
      }
    }, { passive: true });
  });

  /* -------------------------------------------------------------------------
     3. EMAIL CLIPBOARD COPY
     ------------------------------------------------------------------------- */
  var copyBtn = document.querySelector('[data-copy]');
  var copyLabel = document.getElementById('copy-label');
  var copyResetTimer = null;

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy');
      if (!text || !navigator.clipboard) return;

      navigator.clipboard.writeText(text).then(function () {
        copyBtn.classList.add('copied');
        copyLabel.textContent = 'Copied';

        clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(function () {
          copyBtn.classList.remove('copied');
          copyLabel.textContent = 'Copy address';
        }, 2000);
      });
    });
  }

  /* -------------------------------------------------------------------------
     4. GSAP & SCROLLTRIGGER ENTRANCES & REVEALS
     Dieter Rams Precision Print Mechanics · Silky Smooth & 100% Reliable
     ------------------------------------------------------------------------- */
  function initGSAPAnimations() {
    if (typeof gsap === 'undefined') return;

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 1. Hero Entrance Timeline (Plays smoothly on load with hardware acceleration)
    var heroTl = gsap.timeline({
      defaults: { ease: 'power3.out', force3D: true }
    });

    // Synchronize ASCII Ocean Canvas emergence alongside the headline words
    heroTl.fromTo('.hero-ocean-wrap', {
      opacity: 0
    }, {
      opacity: 1,
      duration: 1.2,
      ease: 'power2.out',
      force3D: true
    }, 0.08)
    .fromTo('.hero-headline .mask-inner', {
      y: '115%'
    }, {
      y: '0%',
      duration: 0.85,
      stagger: 0.12,
      ease: 'power3.out',
      force3D: true
    }, 0.08)
    .fromTo('.hero-lead', {
      y: 16,
      opacity: 0
    }, {
      y: 0,
      opacity: 1,
      duration: 0.75,
      ease: 'power3.out',
      force3D: true
    }, '-=0.55')
    .fromTo('.hero-actions', {
      y: 14,
      opacity: 0
    }, {
      y: 0,
      opacity: 1,
      duration: 0.75,
      ease: 'power3.out',
      force3D: true
    }, '-=0.60');

    // 2. Section Hairline Dividers (<hr class="divider"> draws across)
    if (typeof ScrollTrigger !== 'undefined') {
      var dividers = gsap.utils.toArray('.divider');
      dividers.forEach(function (divider) {
        gsap.from(divider, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.75,
          ease: 'power2.out',
          force3D: true,
          scrollTrigger: {
            trigger: divider,
            start: 'top 94%',
            toggleActions: 'play none none none',
            fastScrollEnd: true
          }
        });
      });

      // 3. Section Scroll Reveals
      var sections = document.querySelectorAll('.section:not(.hero-section)');
      sections.forEach(function (sec) {
        var sidebar = sec.querySelector('.col-sidebar');
        var main = sec.querySelector('.col-main');
        var revealTrigger = sec.closest('.products-switcher') || sec;

        if (sidebar) {
          gsap.from(sidebar, {
            y: 28,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: revealTrigger,
              start: 'top 88%',
              toggleActions: 'play none none none',
              fastScrollEnd: true
            }
          });
        }

        if (main) {
          // If section contains principles list, stagger the cards
          var principles = main.querySelectorAll('.principle-item');
          if (principles.length > 0) {
            gsap.from(principles, {
              y: 24,
              opacity: 0,
              duration: 0.7,
              stagger: 0.12,
              ease: 'power3.out',
              force3D: true,
              scrollTrigger: {
                trigger: main,
                start: 'top 88%',
                toggleActions: 'play none none none',
                fastScrollEnd: true
              }
            });
          } else {
            gsap.from(main, {
              y: 28,
              opacity: 0,
              duration: 0.75,
              delay: 0.08,
              ease: 'power3.out',
              force3D: true,
              scrollTrigger: {
                trigger: revealTrigger,
                start: 'top 88%',
                toggleActions: 'play none none none',
                fastScrollEnd: true
              }
            });
          }
        }
      });

      // 4. Footer Entrance
      var footerInner = document.querySelector('.footer-inner');
      if (footerInner) {
        gsap.from(footerInner, {
          y: 20,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.footer',
            start: 'top 92%',
            toggleActions: 'play none none none'
          }
        });
      }
    }
  }

  /* -------------------------------------------------------------------------
     5. PRODUCTS SWITCHER (tabs: one product shown at a time)
     ------------------------------------------------------------------------- */
  var switcher = document.querySelector('.products-switcher');
  if (switcher) {
    var tabs = Array.prototype.slice.call(switcher.querySelectorAll('.product-tab'));
    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute('aria-controls'));
    });

    function selectProduct(index, focusTab) {
      tabs.forEach(function (tab, i) {
        var isActive = i === index;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tab.tabIndex = isActive ? 0 : -1;
        if (panels[i]) panels[i].hidden = !isActive;
      });
      if (focusTab) tabs[index].focus();

      var panel = panels[index];
      if (panel && typeof gsap !== 'undefined') {
        gsap.fromTo(panel.querySelectorAll('.col-sidebar, .col-main'),
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out', overwrite: true }
        );
      }
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectProduct(i); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          selectProduct(next, true);
        }
      });
    });

    // Nav / footer links to #continuum or #klang open that tab and scroll to the section
    panels.forEach(function (panel, i) {
      if (!panel || !panel.id) return;
      document.querySelectorAll('a[href="#' + panel.id + '"]').forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          selectProduct(i);
          switcher.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    });

    var hashIndex = panels.findIndex(function (p) { return p && '#' + p.id === location.hash; });
    if (hashIndex > 0) selectProduct(hashIndex);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGSAPAnimations);
  } else {
    initGSAPAnimations();
  }
})();
