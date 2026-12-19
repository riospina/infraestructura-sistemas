/* ══════════════════════════════════════════════
   AgenticIA — app.js
   Interactividad: nav, filtros, scripts, Winget generator,
   modal Habeas Data, formulario y animaciones.
   ══════════════════════════════════════════════ */

// ── Globales para Winget Express ──
const defaultApps = ['Google.Chrome', '7zip.7zip', 'VideoLAN.VLC', 'AnyDeskSoftwareGmbH.AnyDesk'];

window.seleccionarRecomendadosWinget = function() {
  const checks = document.querySelectorAll('.winget-grid input[type="checkbox"]');
  checks.forEach(c => {
    c.checked = defaultApps.includes(c.value);
  });
  window.generarComandoWinget();
};

window.desmarcarTodosWinget = function() {
  const checks = document.querySelectorAll('.winget-grid input[type="checkbox"]');
  checks.forEach(c => { c.checked = false; });
  window.generarComandoWinget();
};

window.generarComandoWinget = function() {
  const checks = document.querySelectorAll('.winget-grid input[type="checkbox"]:checked');
  const output = document.getElementById('wingetOutput');
  if (!output) return;

  if (checks.length === 0) {
    output.textContent = '# Selecciona al menos un programa arriba para generar el comando...';
    return;
  }

  const ids = Array.from(checks).map(c => c.value);
  if (ids.length === 1) {
    output.textContent = `winget install --id ${ids[0]} --silent --accept-package-agreements --accept-source-agreements`;
  } else {
    output.textContent = `@("${ids.join('", "')}") | ForEach-Object { winget install --id $_ --silent --accept-package-agreements --accept-source-agreements }`;
  }
};

window.copiarComandoWinget = function() {
  const output = document.getElementById('wingetOutput');
  const btn = document.getElementById('btnCopyWinget');
  if (!output || !btn) return;
  const text = output.textContent.trim();
  if (text.startsWith('#')) return;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.textContent;
      btn.textContent = '✅ ¡Copiado!';
      setTimeout(() => { btn.textContent = orig; }, 2000);
    }).catch(() => {
      alert('Copia el texto del recuadro manualmente.');
    });
  }
};

// ── Modal Habeas Data (Ley 1581) ──
window.abrirModalHabeas = function() {
  document.getElementById('modalHabeas')?.classList.add('active');
};

window.cerrarModalHabeas = function() {
  document.getElementById('modalHabeas')?.classList.remove('active');
};

document.addEventListener('DOMContentLoaded', () => {

  // ── Navbar scroll effect ──
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // ── Mobile nav toggle ──
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.querySelector('.nav-links');
  navToggle?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
  });
  navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks?.classList.remove('open'));
  });

  // ── Script filter ──
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const scriptCards = document.querySelectorAll('.script-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      scriptCards.forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.style.display = show ? 'block' : 'none';
        if (show) {
          card.style.animation = 'fadeIn .3s ease';
        }
      });
    });
  });

  // ── Copy script commands ──
  const SCRIPTS = {
    sysinfo:   'irm https://agenticia.co/scripts/Diagnostico-Sistema.ps1 | iex',
    adaudit:   'irm https://agenticia.co/scripts/AD-Auditoria.ps1 | iex',
    hardening: 'irm https://agenticia.co/scripts/Hardening-CIS-W11.ps1 | iex',
    winget:    'irm https://agenticia.co/scripts/Instalador-Apps.ps1 | iex',
    adclean:   'irm https://agenticia.co/scripts/AD-Limpieza-Inactivos.ps1 | iex',
    bitlocker: 'irm https://agenticia.co/scripts/BitLocker-Gestion.ps1 | iex',
  };

  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key     = btn.dataset.script;
      const cmd     = SCRIPTS[key] || '';
      const codeEl  = document.getElementById(`code-${key}`);

      if (codeEl) {
        codeEl.classList.toggle('hidden');
      }

      if (navigator.clipboard && cmd) {
        navigator.clipboard.writeText(cmd).then(() => {
          const orig = btn.textContent;
          btn.textContent = '✅ Copiado!';
          btn.style.borderColor = 'rgba(34,197,94,.5)';
          btn.style.color = '#22c55e';
          setTimeout(() => {
            btn.textContent = orig;
            btn.style.borderColor = '';
            btn.style.color = '';
          }, 2000);
        }).catch(() => {
          if (codeEl) codeEl.classList.remove('hidden');
        });
      }
    });
  });

  // ── Intersection Observer (appear animations) ──
  const observerOpts = { threshold: 0.1, rootMargin: '0px 0px -40px 0px' };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity    = '1';
        entry.target.style.transform  = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, observerOpts);

  const animated = [
    ...document.querySelectorAll('.service-card'),
    ...document.querySelectorAll('.script-card'),
    ...document.querySelectorAll('.auto-card'),
    ...document.querySelectorAll('.ia-step'),
    ...document.querySelectorAll('.info-card'),
    ...document.querySelectorAll('.case-chip'),
    ...document.querySelectorAll('.winget-wrapper'),
  ];

  animated.forEach((el, i) => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity .5s ease ${i * 0.05}s, transform .5s ease ${i * 0.05}s`;
    observer.observe(el);
  });

  // ── Contact form ──
  const form      = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const btnText   = document.getElementById('btnText');
  const btnLoader = document.getElementById('btnLoader');
  const formMsg   = document.getElementById('formMsg');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre  = form.nombre.value.trim();
    const email   = form.email.value.trim();
    const servicio= form.servicio.value;
    const mensaje = form.mensaje.value.trim();
    const habeas  = form.habeas.checked;

    if (!nombre || !email || !servicio || !mensaje || !habeas) {
      showMsg('Por favor completa todos los campos obligatorios (*) y autoriza el tratamiento de datos.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMsg('El formato del email no es válido.', 'error');
      return;
    }

    submitBtn.disabled = true;
    btnText?.classList.add('hidden');
    btnLoader?.classList.remove('hidden');
    formMsg?.classList.add('hidden');

    const data = {
      nombre,
      empresa:  form.empresa?.value.trim() || 'No especificada',
      email,
      whatsapp: form.whatsapp?.value.trim() || 'No especificado',
      servicio,
      mensaje,
      fecha:    new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota' }),
    };

    const wa = buildWhatsApp(data);

    try {
      const webhookUrl = window.AGENTICIA_CONFIG?.webhookUrl;
      if (webhookUrl) {
        const res = await fetch(webhookUrl, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(data),
        });
        if (!res.ok) throw new Error('webhook_fail');
      }
      showMsg('✅ ¡Solicitud recibida! Te contactaremos en menos de 2 horas.', 'success');
      form.reset();
    } catch (_) {
      // Fallback: open WhatsApp directly
      window.open(wa, '_blank');
      showMsg('📱 Redirigiendo a WhatsApp oficial de AgenticIA...', 'success');
      form.reset();
    } finally {
      submitBtn.disabled = false;
      btnText?.classList.remove('hidden');
      btnLoader?.classList.add('hidden');
    }
  });

  function showMsg(msg, type) {
    if (!formMsg) return;
    formMsg.textContent = msg;
    formMsg.className   = `form-msg ${type}`;
    formMsg.classList.remove('hidden');
    formMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function buildWhatsApp(data) {
    const msg = encodeURIComponent(
      `🚀 *Nueva solicitud AgenticIA*\n` +
      `👤 *Nombre:* ${data.nombre}\n` +
      `🏢 *Empresa:* ${data.empresa}\n` +
      `📧 *Email:* ${data.email}\n` +
      `📱 *WhatsApp:* ${data.whatsapp}\n` +
      `🛠️ *Servicio:* ${data.servicio}\n` +
      `📝 *Mensaje:* ${data.mensaje}\n` +
      `⏰ *Fecha:* ${data.fecha}`
    );
    const phone = window.AGENTICIA_CONFIG?.whatsapp || '573160555729';
    return `https://wa.me/${phone}?text=${msg}`;
  }

  // ── Terminal typing animation ──
  const typedEl = document.querySelector('.t-cmd.typed');
  if (typedEl) {
    const fullText = typedEl.textContent;
    typedEl.textContent = '';
    let i = 0;
    const type = () => {
      if (i < fullText.length) {
        typedEl.textContent += fullText[i++];
        setTimeout(type, 35 + Math.random() * 25);
      }
    };
    setTimeout(type, 600);
  }

  // Inicializar apps por defecto en Winget
  window.seleccionarRecomendadosWinget?.();
});
