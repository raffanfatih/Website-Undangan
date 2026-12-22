(() => {
  const screen = document.getElementById('envelopeScreen');
  const envelope = document.getElementById('envelope');
  const invitation = document.getElementById('invitation');
  const music = document.getElementById('backgroundMusic');
  const audioToggle = document.getElementById('audioToggle');
  const photo = document.getElementById('arturoPhoto');
  const fallback = document.getElementById('photoFallback');
  let opened = false;
  let audioAvailable = true;

  // Event time is expressed with an explicit WIB offset (UTC+7).
  const eventTime = new Date('2026-12-24T11:00:00+07:00').getTime();
  const eventDayEnd = new Date('2026-12-25T00:00:00+07:00').getTime();
  const countNodes = {
    days: document.getElementById('days'), hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'), seconds: document.getElementById('seconds'),
    message: document.getElementById('countMessage')
  };
  const pad = value => String(value).padStart(2, '0');

  function updateCountdown() {
    const remaining = eventTime - Date.now();
    if (remaining <= 0) {
      Object.values(countNodes).slice(0, 4).forEach(node => { node.textContent = '00'; });
      countNodes.message.textContent = Date.now() < eventDayEnd
        ? 'Acara sedang berlangsung'
        : 'Acara telah selesai';
      return;
    }
    const totalSeconds = Math.floor(remaining / 1000);
    countNodes.days.textContent = String(Math.floor(totalSeconds / 86400));
    countNodes.hours.textContent = pad(Math.floor(totalSeconds % 86400 / 3600));
    countNodes.minutes.textContent = pad(Math.floor(totalSeconds % 3600 / 60));
    countNodes.seconds.textContent = pad(totalSeconds % 60);
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  function setAudioState(muted) {
    audioToggle.classList.toggle('is-muted', muted);
    audioToggle.setAttribute('aria-pressed', String(!muted));
    const label = muted ? 'Aktifkan suara musik' : 'Matikan suara musik';
    audioToggle.setAttribute('aria-label', label);
    audioToggle.title = label;
  }
  setAudioState(true);

  music.addEventListener('error', () => {
    audioAvailable = false;
    setAudioState(true);
    audioToggle.title = 'Tambahkan assets/music-instrumental.mp3 untuk memutar musik';
    audioToggle.setAttribute('aria-label', 'Musik belum tersedia');
  });

  async function startMusic() {
    if (!audioAvailable) return;
    music.volume = 0.55;
    music.muted = false;
    try {
      await music.play();
      setAudioState(false);
    } catch (_) {
      // Some browsers may block playback or the optional file may be absent.
      setAudioState(true);
    }
  }

  audioToggle.addEventListener('click', async () => {
    if (!audioAvailable) return;
    if (music.paused) {
      music.muted = false;
      try { await music.play(); setAudioState(false); }
      catch (_) { setAudioState(true); }
    } else {
      music.muted = !music.muted;
      setAudioState(music.muted);
    }
  });

  function openInvitation() {
    if (opened) return;
    opened = true;
    envelope.classList.add('opened');
    startMusic();
    window.setTimeout(() => {
      screen.classList.add('is-opening');
      invitation.inert = false;
      invitation.removeAttribute('inert');
      document.body.style.background = 'var(--ivory)';
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) window.setTimeout(() => document.getElementById('home').scrollIntoView({behavior:'smooth'}), 60);
      screen.setAttribute('aria-hidden', 'true');
    }, 1700);
  }
  envelope.addEventListener('click', openInvitation);
  envelope.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openInvitation(); }
  });

  photo.addEventListener('error', () => {
    photo.hidden = true;
    fallback.hidden = false;
  });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, {threshold: 0.12});
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }
})();

// Auto-pause musik saat pindah tab, pindah window, atau keluar halaman
(() => {
  const music = document.getElementById('backgroundMusic');
  const audioToggle = document.getElementById('audioToggle');
  if (!music) return;

  let wasPlayingBeforeLeave = false;

  const pauseOnLeave = () => {
    if (!music.paused) {
      wasPlayingBeforeLeave = true;
      music.pause();
      if (audioToggle) audioToggle.classList.add('is-muted');
    }
  };

  const resumeOnReturn = () => {
    if (wasPlayingBeforeLeave && !document.hidden) {
      wasPlayingBeforeLeave = false;
      music.play().then(() => {
        if (audioToggle) audioToggle.classList.remove('is-muted');
      }).catch(() => {});
    }
  };

  // Saat pindah tab / minimize / kunci layar HP
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseOnLeave();
    } else {
      resumeOnReturn();
    }
  });

  // Saat pindah ke window / aplikasi lain
  window.addEventListener('blur', pauseOnLeave);
  window.addEventListener('focus', resumeOnReturn);

  // Saat menutup tab atau keluar dari halaman
  window.addEventListener('pagehide', pauseOnLeave);
})();

// Auto-slide carousel foto profil
(() => {
  const track = document.getElementById('photoTrack');
  if (!track) return;

  const slides = track.querySelectorAll('.portrait');
  if (slides.length <= 1) return;

  // Duplikat foto pertama di paling akhir agar transisi loop mulus
  const firstClone = slides[0].cloneNode(true);
  firstClone.removeAttribute('id');
  track.appendChild(firstClone);

  let index = 0;
  const totalSlides = slides.length;
  const intervalMs = 2500; // 2500 ms = 2,5 detik tiap foto

  window.setInterval(() => {
    if (document.hidden) return; // Jeda saat pengguna pindah tab

    index += 1;
    track.style.transition = 'transform 0.45s ease-in-out';
    track.style.transform = `translateX(-${index * 100}%)`;

    // Reset diam-diam ke awal setelah sampai di foto duplikat
    if (index >= totalSlides) {
      window.setTimeout(() => {
        track.style.transition = 'none';
        index = 0;
        track.style.transform = 'translateX(0)';
      }, 450); // Samakan dengan durasi transition CSS (0.45s = 450ms)
    }
  }, intervalMs);
})();