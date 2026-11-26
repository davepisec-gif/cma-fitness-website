const menuButton = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    document.body.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      document.body.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

document.querySelectorAll("[data-year]").forEach((node) => {
  node.textContent = new Date().getFullYear();
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));

document.querySelectorAll("[data-image-fallback]").forEach((image) => {
  image.addEventListener("error", () => {
    const frame = image.closest(".screenshot-frame");
    if (!frame) return;

    frame.innerHTML = `
      <div class="screenshot-placeholder">
        Add <strong>${image.getAttribute("src")}</strong> to display this screenshot.
      </div>
    `;
  });
});

const showcaseTabs = [...document.querySelectorAll('[data-showcase]')];
function selectShowcase(tab){
 showcaseTabs.forEach(button=>{const active=button===tab;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;document.getElementById('showcase-'+button.dataset.showcase).hidden=!active;});
}
showcaseTabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectShowcase(tab));tab.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%showcaseTabs.length;else if(event.key==='ArrowLeft')next=(index+showcaseTabs.length-1)%showcaseTabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=showcaseTabs.length-1;else return;event.preventDefault();selectShowcase(showcaseTabs[next]);showcaseTabs[next].focus();});});

// Keep a single FAQ answer open within each question group.
document.querySelectorAll('.faq-list').forEach(group => {
  const topics = [...group.querySelectorAll('details.faq')];
  topics.forEach(topic => topic.addEventListener('toggle', () => {
    if (!topic.open) return;
    topics.forEach(other => { if (other !== topic) other.open = false; });
  }));
});

const appViewer = document.getElementById('app-viewer');
if (appViewer) {
  const pageSets = {
    windows: [
      ['trainer-training-188.png', 'Training'],
      ['trainer-nutrition-188.png', 'Nutrition & hydration'],
      ['trainer-progress-188.png', 'Progress'],
      ['trainer-settings-188.png', 'Settings & backups'],
      ['trainer-home-188.png', 'Home']
    ],
    android: [
      ['android-training-20261126.png', 'Training'],
      ['android-nutrition-20261126.png', 'Nutrition & hydration'],
      ['android-progress-20261126.png', 'Progress'],
      ['android-help-20261126.png', 'Quick Help'],
      ['android-packages-20261126.png', 'Packages']
    ]
  };
  let viewerPlatform = 'windows';
  let viewerIndex = 0;
  let viewerTrigger = null;
  let previousOverflow = '';
  let touchStart = null;
  const viewerImage = document.getElementById('viewer-image');
  const viewerPages = document.getElementById('viewer-pages');
  const viewerImageWrap = appViewer.querySelector('.viewer-image-wrap');

  function showViewerPage() {
    const pages = pageSets[viewerPlatform];
    const page = pages[viewerIndex];
    const platformLabel = viewerPlatform === 'windows' ? 'Windows Trainer' : 'Android Personal';
    viewerImage.src = 'images/' + page[0];
    viewerImage.alt = platformLabel + ' — ' + page[1];
    document.getElementById('app-viewer-title').textContent = page[1];
    document.getElementById('viewer-platform').textContent = platformLabel;
    document.getElementById('viewer-count').textContent = (viewerIndex + 1) + ' of ' + pages.length;
    [...viewerPages.children].forEach((button, index) => button.setAttribute('aria-pressed', String(index === viewerIndex)));
    const nextImage = new Image();
    nextImage.src = 'images/' + pages[(viewerIndex + 1) % pages.length][0];
  }

  function moveViewer(delta) {
    const length = pageSets[viewerPlatform].length;
    viewerIndex = (viewerIndex + delta + length) % length;
    showViewerPage();
  }

  function buildPageButtons() {
    viewerPages.replaceChildren();
    pageSets[viewerPlatform].forEach((page, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = page[1];
      button.setAttribute('aria-label', 'Show ' + page[1] + ' screenshot, ' + (index + 1) + ' of 5');
      button.addEventListener('click', () => { viewerIndex = index; showViewerPage(); });
      viewerPages.append(button);
    });
  }

  document.querySelectorAll('[data-app-viewer]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (typeof appViewer.showModal !== 'function') { location.href = link.href; return; }
    viewerTrigger = link;
    viewerPlatform = link.dataset.appViewer;
    const filename = new URL(link.href, location.href).pathname.split('/').pop();
    const index = pageSets[viewerPlatform].findIndex(page => page[0] === filename);
    viewerIndex = index < 0 ? 0 : index;
    buildPageButtons();
    showViewerPage();
    previousOverflow = document.documentElement.style.overflow;
    appViewer.showModal();
    appViewer.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
  }));

  document.getElementById('viewer-close').addEventListener('click', () => appViewer.close());
  document.getElementById('viewer-prev').addEventListener('click', () => moveViewer(-1));
  document.getElementById('viewer-next').addEventListener('click', () => moveViewer(1));
  appViewer.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); moveViewer(1); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); moveViewer(-1); }
    else if (event.key === 'Home') { event.preventDefault(); viewerIndex = 0; showViewerPage(); }
    else if (event.key === 'End') { event.preventDefault(); viewerIndex = pageSets[viewerPlatform].length - 1; showViewerPage(); }
  });
  viewerImageWrap.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  viewerImageWrap.addEventListener('touchend', event => {
    if (!touchStart || event.touches.length || event.changedTouches.length !== 1) { touchStart = null; return; }
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) moveViewer(dx < 0 ? 1 : -1);
    touchStart = null;
  }, { passive: true });
  viewerImageWrap.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
  appViewer.addEventListener('close', () => {
    document.documentElement.style.overflow = previousOverflow;
    touchStart = null;
    if (viewerTrigger?.isConnected) viewerTrigger.focus();
  });
}

// Actual header height and viewport height govern reflow, including rotation.
const header=document.querySelector('.site-header');
function closeMenu(){if(nav && menuButton){nav.classList.remove('open');document.body.classList.remove('menu-open');menuButton.setAttribute('aria-expanded','false');}}
function measureHeader(){if(header)document.documentElement.style.setProperty('--header-height',header.getBoundingClientRect().height+'px');if(window.innerWidth>1040)closeMenu();}
if(header){new ResizeObserver(measureHeader).observe(header);measureHeader();}
window.addEventListener('resize',measureHeader,{passive:true});
document.addEventListener('keydown',event=>{if(event.key==='Escape' && nav?.classList.contains('open')){closeMenu();menuButton.focus();}});
