// --- Mobile Navigation Dropdowns ---
document.addEventListener('DOMContentLoaded', function () {
  // Find all chevron-down buttons in navs (mobile and desktop)
  const allDropdownBtns = document.querySelectorAll('button.p-1[aria-expanded]');
  allDropdownBtns.forEach(function(btn) {
    // Only for mobile nav: check if button is inside .mx-4 (mobile nav container)
    let el = btn;
    let isMobile = false;
    while (el && el !== document.body) {
      if (el.className && el.className.includes('mx-4')) {
        isMobile = true;
        break;
      }
      el = el.parentElement;
    }
    if (!isMobile) return;
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      // Toggle aria-expanded
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', !expanded);

      // Find the next sibling of the parent div which is our dropdown menu
      var parentDiv = btn.closest('div');
      var dropdown = parentDiv ? parentDiv.nextElementSibling : null;

      if (dropdown && dropdown.classList.contains('hidden')) {
        // Show dropdown
        dropdown.classList.remove('hidden');
        // Rotate chevron 180 degrees (if present)
        var chevronSvg = btn.querySelector && btn.querySelector('svg');
        if (chevronSvg) chevronSvg.style.transform = 'rotate(180deg)';
      } else if (dropdown) {
        // Hide dropdown
        dropdown.classList.add('hidden');
        // Reset chevron rotation
        var chevronSvg2 = btn.querySelector && btn.querySelector('svg');
        if (chevronSvg2) chevronSvg2.style.transform = 'rotate(0deg)';
      }
    });
  });
});
// --- Search Pop-up and Results Logic ---
document.addEventListener('DOMContentLoaded', function () {
  // Find all buttons with aria-label="Open search"
  const allSearchBtns = document.querySelectorAll('button[aria-label="Open search"]');
  let searchBtn = null;
  for (const btn of allSearchBtns) {
    // Look for the desktop search button by class
    if (btn.className && btn.className.includes('md:inline-flex')) {
      searchBtn = btn;
      break;
    }
  }
  // Search pop-up dialog
  const searchDialog = document.querySelector('div[role="dialog"][aria-modal="true"]');
  // Close button inside dialog
  const closeBtn = searchDialog && searchDialog.querySelector('button.p-2.rounded-md.text-white');

  // Mock search data
  const mockData = {
    pages: [
      { title: 'About Rivers State', url: 'about.html', description: 'Learn about Rivers State history and demographics' },
      { title: 'Executive Governor', url: 'executives/governor.html', description: 'Profile of the Executive Governor' },
      { title: 'State Projects', url: 'projects.html', description: 'Ongoing and completed state projects' }
    ],
    posts: [
      { title: 'New Healthcare Centers Commissioned', url: 'news/healthcare-centers.html', date: '2025-10-15', description: 'Governor commissions 10 new primary healthcare centers' },
      { title: 'Education Reform Program Launched', url: 'news/education-reform.html', date: '2025-10-10', description: 'Major education sector reforms announced' }
    ],
    events: [
      { title: 'State Executive Council Meeting', url: 'events/council-meeting.html', date: '2025-10-25', description: 'Monthly executive council meeting' },
      { title: 'Cultural Festival', url: 'events/cultural-festival.html', date: '2025-11-01', description: 'Annual Rivers State cultural festival' }
    ],
    projects: [
      { title: 'Port Harcourt Road Expansion', url: 'projects/road-expansion.html', status: 'Ongoing', description: 'Major road expansion project in Port Harcourt' },
      { title: 'New Model Schools', url: 'projects/model-schools.html', status: 'Completed', description: 'Construction of 10 new model schools' }
    ]
  };

  // Search function
  function searchContent(query) {
    const results = {};
    const searchQuery = query.toLowerCase();

    // Search in each category
    Object.keys(mockData).forEach(category => {
      results[category] = mockData[category].filter(item => 
        item.title.toLowerCase().includes(searchQuery) || 
        item.description.toLowerCase().includes(searchQuery)
      );
    });

    return results;
  }

  // Handle search form submission
  function handleSearch(event) {
    event.preventDefault();
    const searchInput = event.target.querySelector('input[name="q"]');
    const query = searchInput.value.trim();
    if (query) {
      window.location.href = `search.html?q=${encodeURIComponent(query)}`;
    }
  }

  // Handle search results tabs
  function handleSearchTabs() {
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q');
    
    if (query) {
      // Update search query display
      const queryDisplay = document.querySelector('p.mt-2.text-sm.text-slate-600 strong');
      if (queryDisplay) {
        queryDisplay.textContent = query;
      }

      // Get search results
      const results = searchContent(query);

      // Handle tab switching and results display
      const tabButtons = document.querySelectorAll('[data-search-tab]');
      const resultContainers = document.querySelectorAll('[data-search-results]');

      // Initialize tabs
      tabButtons.forEach(button => {
        button.addEventListener('click', () => {
          // Update active tab
          tabButtons.forEach(btn => {
            btn.classList.remove('bg-white', 'text-primary', 'font-semibold');
            btn.classList.add('text-slate-200');
          });
          button.classList.add('bg-white', 'text-primary', 'font-semibold');
          button.classList.remove('text-slate-200');

          // Show corresponding results
          const category = button.getAttribute('data-search-tab');
          resultContainers.forEach(container => {
            if (container.getAttribute('data-search-results') === category) {
              container.classList.remove('hidden');
              
              // Render results for the category
              const categoryResults = results[category];
              let html = '';
              
              if (categoryResults && categoryResults.length > 0) {
                categoryResults.forEach(result => {
                  html += `
                    <a href="${result.url}" class="block p-4 rounded-lg border border-slate-200 hover:border-primary hover:bg-primary/5">
                      <h3 class="font-semibold">${result.title}</h3>
                      ${result.date ? `<div class="text-sm text-slate-500 mt-1">${new Date(result.date).toLocaleDateString()}</div>` : ''}
                      ${result.status ? `<div class="text-sm text-slate-500 mt-1">Status: ${result.status}</div>` : ''}
                      <p class="text-sm text-slate-600 mt-2">${result.description}</p>
                    </a>
                  `;
                });
              } else {
                html = '<div class="text-sm text-slate-400">No results found in this category.</div>';
              }
              
              container.innerHTML = html;
            } else {
              container.classList.add('hidden');
            }
          });
        });
      });

      // Trigger click on first tab
      if (tabButtons[0]) {
        tabButtons[0].click();
      }
    }
  }

  // Add submit handler to search form
  const searchForm = document.querySelector('form');
  if (searchForm) {
    searchForm.addEventListener('submit', handleSearch);
  }

  // Show/hide search dialog
  if (searchBtn && searchDialog) {
    searchBtn.addEventListener('click', function () {
      searchDialog.style.display = 'block';
      // Optionally focus the input
      const input = searchDialog.querySelector('input[name="q"]');
      if (input) input.focus();
    });
  }
  if (closeBtn && searchDialog) {
    closeBtn.addEventListener('click', function () {
      searchDialog.style.display = 'none';
    });
  }

  // Initialize search results if on search page
  if (window.location.pathname.includes('search.html')) {
    handleSearchTabs();
  }
});
// Main UI interactions for Rivers State site
(function () {
  'use strict';

  // Helpers
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var isMobile = function () { return window.matchMedia('(max-width: 767px)').matches; };

  // Accessible dropdowns for desktop nav
  function initDesktopDropdowns() {
    $$("nav .relative").forEach(function (root) {
      var btn = root.querySelector('button[aria-label^="Toggle"]');
      var menu = root.querySelector('.absolute');
      if (!btn || !menu) return;
      // show/hide helpers
      var open = function () {
        menu.style.opacity = '1';
        menu.style.transform = 'scale(1)';
        menu.style.pointerEvents = 'auto';
        menu.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      };
      var close = function () {
        menu.style.opacity = '';
        menu.style.transform = '';
        menu.style.pointerEvents = '';
        menu.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      };

      // hover (desktop) and focus
      var hoverDelay;
      root.addEventListener('mouseenter', function () {
        if (isMobile()) return;
        clearTimeout(hoverDelay);
        open();
      });
      root.addEventListener('mouseleave', function () {
        if (isMobile()) return;
        hoverDelay = setTimeout(close, 150);
      });
      btn.addEventListener('click', function (e) {
        // toggle (useful for keyboard/desktop click)
        e.preventDefault();
        if (menu.classList.contains('open')) close(); else open();
      });

      // close on escape
      root.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') close();
      });
    });
  }

  // Mobile nav toggle and accordion submenus
  function initMobileNav() {
    var menuToggle = $('header button[aria-label="Toggle menu"]');
    var mobileMenu = $('header .md\\:hidden.absolute.left-0.right-0.top-full.mt-2'); // main mobile nav div
    if (!menuToggle || !mobileMenu) return;

    var hamburgerBtn = function() {
      return '<button aria-label="Toggle menu" aria-expanded="false" class="inline-flex items-center justify-center rounded-md p-2 border border-white/10 bg-white/5">' +
        '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">' +
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>' +
        '</svg></button>';
    };
    var closeBtn = function() {
      return '<button aria-label="Toggle menu" aria-expanded="true" class="inline-flex items-center justify-center rounded-md p-2 border border-white/10 bg-white/5">' +
        '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">' +
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>' +
        '</svg></button>';
    };

    // Replace the button in the DOM
    function replaceMenuToggle(opened) {
      var newBtn = document.createElement('div');
      newBtn.innerHTML = opened ? closeBtn() : hamburgerBtn();
      var btn = newBtn.firstChild;
      menuToggle.parentNode.replaceChild(btn, menuToggle);
      menuToggle = btn;
      menuToggle.addEventListener('click', function () {
        if (menuToggle.getAttribute('aria-expanded') === 'true') {
          closeMenu();
        } else {
          openMenu();
        }
      });
    }

    var openMenu = function () {
      mobileMenu.classList.remove('scale-y-0', 'opacity-0', 'pointer-events-none');
      mobileMenu.classList.add('scale-y-100', 'opacity-100');
      // Do not set body overflow, so scrollbar remains visible
      replaceMenuToggle(true);
    };
    var closeMenu = function () {
      mobileMenu.classList.remove('scale-y-100', 'opacity-100');
      mobileMenu.classList.add('scale-y-0', 'opacity-0', 'pointer-events-none');
      // Do not set body overflow
      replaceMenuToggle(false);
    };

    // initialize closed on mobile
    if (isMobile()) closeMenu();
    else replaceMenuToggle(false);

    // accordion behavior for submenu buttons inside mobile menu
    $$(".md\\:hidden button[aria-expanded]").forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');

        // Find dropdown menu for this button (guard parentElement)
        var submenu = btn.parentElement ? btn.parentElement.nextElementSibling : null;
        if (!submenu) return;

        // Rotate chevron icon (if present)
        var chevron = btn.querySelector && btn.querySelector('svg');
        if (chevron) {
          chevron.style.transform = expanded ? '' : 'rotate(180deg)';
        }

        if (expanded) {
          submenu.classList.add('hidden');
        } else {
          submenu.classList.remove('hidden');
        }
      });
    });
  }

  // Search modal open/close, focus trap basic
  function initSearchModal() {
    var openButtons = $$("button[aria-label*='Search']");
    var modal = document.querySelector('div[role="dialog"]');
    if (!modal) return;
    var overlay = modal; // outer dialog wrapper
    var closeBtn = modal.querySelector('button');
    var input = modal.querySelector('input[name="q"]');

    var open = function () {
      overlay.style.display = 'block';
      setTimeout(function () { overlay.classList.add('visible'); }, 10);
      document.documentElement.classList.add('search-open');
      if (input) input.focus();
    };
    var close = function () {
      overlay.classList.remove('visible');
      overlay.style.display = 'none';
      document.documentElement.classList.remove('search-open');
    };

    openButtons.forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        open();
      });
    });

    closeBtn && closeBtn.addEventListener('click', function () { close(); });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (overlay.style.display === 'block') close();
      }
    });
  }

  // Small scroll reveal animations for .slide-up and image fade
  function initScrollAnimations() {
    var items = $$('.slide-up');
    var imgs = $$('.img-fade');
    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -64px 0px', threshold: 0.08 });
      items.forEach(function (el) { io.observe(el); });
      imgs.forEach(function (el) { io.observe(el); });
    } else {
      // fallback: add class immediately
      items.forEach(function (el) { el.classList.add('in-view'); });
      imgs.forEach(function (el) { el.classList.add('loaded'); });
    }
  }

  // Hide mini-top-navigation-menu on mobile when page is scrolled (compact behaviour)
  function initHideMiniTopOnScroll() {
    var mini = $('header > div.w-full'); // the thin top bar container
    if (!mini) return;
    var last = window.pageYOffset || document.documentElement.scrollTop;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!isMobile()) { mini.style.transform = ''; return; }
      if (!ticking) {
        window.requestAnimationFrame(function () {
          var y = window.pageYOffset || document.documentElement.scrollTop;
          if (y > last && y > 40) {
            // scrolling down
            mini.style.transform = 'translateY(-100%)';
            // add negative top margin on mobile when hidden
            if (!mini.classList.contains('-mt-8')) mini.classList.add('-mt-8');
          } else {
            // scrolling up
            mini.style.transform = '';
            if (mini.classList.contains('-mt-8')) mini.classList.remove('-mt-8');
          }
          last = y;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // Smooth scroll to top when clicking logo (if desired)
  function initLogoSmoothScroll() {
    var logo = $('header a[href="index.html"]');
    if (!logo) return;
    logo.addEventListener('click', function (e) {
      // if link points to index and we are already on index, smooth scroll
      if (location.pathname.endsWith('index.html') || location.pathname === '/' ) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // Initialize everything on DOM ready
  function ready(fn) {
    if (document.readyState !== 'loading') return fn();
    document.addEventListener('DOMContentLoaded', fn);
  }

  // Mock search data for testing
  var mockData = {
    pages: [
      { title: 'About Rivers State', url: 'about.html', description: 'Learn about Rivers State history and demographics' },
      { title: 'Executive Governor', url: 'executives/governor.html', description: 'Profile of the Executive Governor' },
      { title: 'State Projects', url: 'projects.html', description: 'Ongoing and completed state projects' }
    ],
    posts: [
      { title: 'New Healthcare Centers Commissioned', url: 'news/healthcare-centers.html', date: '2025-10-15', description: 'Governor commissions 10 new primary healthcare centers' },
      { title: 'Education Reform Program Launched', url: 'news/education-reform.html', date: '2025-10-10', description: 'Major education sector reforms announced' }
    ],
    events: [
      { title: 'State Executive Council Meeting', url: 'events/council-meeting.html', date: '2025-10-25', description: 'Monthly executive council meeting' },
      { title: 'Cultural Festival', url: 'events/cultural-festival.html', date: '2025-11-01', description: 'Annual Rivers State cultural festival' }
    ],
    projects: [
      { title: 'Port Harcourt Road Expansion', url: 'projects/road-expansion.html', status: 'Ongoing', description: 'Major road expansion project in Port Harcourt' },
      { title: 'New Model Schools', url: 'projects/model-schools.html', status: 'Completed', description: 'Construction of 10 new model schools' }
    ]
  };

  // Search function
  function searchContent(query) {
    var results = {};
    var searchQuery = query.toLowerCase();

    Object.keys(mockData).forEach(function(category) {
      results[category] = mockData[category].filter(function(item) {
        return item.title.toLowerCase().includes(searchQuery) || 
               item.description.toLowerCase().includes(searchQuery);
      });
    });

    return results;
  }

  // Initialize search results
  function initSearchResults() {
    var urlParams = new URLSearchParams(window.location.search);
    var query = urlParams.get('q');
    
    if (query) {
      // Update search query display
      var queryDisplay = document.querySelector('p.mt-2.text-sm.text-slate-600 strong');
      if (queryDisplay) {
        queryDisplay.textContent = query;
      }

      // Get search results
      var results = searchContent(query);

      // Handle tab switching
      var tabButtons = document.querySelectorAll('[data-search-tab]');
      var resultContainers = document.querySelectorAll('[data-search-results]');

      tabButtons.forEach(function(button) {
        button.addEventListener('click', function() {
          var category = button.getAttribute('data-search-tab');
          
          // Update active tab styles
          tabButtons.forEach(function(btn) {
            btn.classList.remove('bg-white', 'text-primary', 'font-semibold');
            btn.classList.add('text-slate-200');
          });
          button.classList.add('bg-white', 'text-primary', 'font-semibold');
          button.classList.remove('text-slate-200');

          // Show corresponding results
          resultContainers.forEach(function(container) {
            if (container.getAttribute('data-search-results') === category) {
              container.classList.remove('hidden');
              
              // Render results
              var categoryResults = results[category];
              var html = '';
              
              if (categoryResults && categoryResults.length > 0) {
                categoryResults.forEach(function(result) {
                  html += '<a href="' + result.url + '" class="block p-4 rounded-lg border border-slate-200 hover:border-primary hover:bg-primary/5">' +
                    '<h3 class="font-semibold">' + result.title + '</h3>' +
                    (result.date ? '<div class="text-sm text-slate-500 mt-1">' + new Date(result.date).toLocaleDateString() + '</div>' : '') +
                    (result.status ? '<div class="text-sm text-slate-500 mt-1">Status: ' + result.status + '</div>' : '') +
                    '<p class="text-sm text-slate-600 mt-2">' + result.description + '</p>' +
                  '</a>';
                });
              } else {
                html = '<div class="text-sm text-slate-400">No results found in this category.</div>';
              }
              
              container.innerHTML = html;
            } else {
              container.classList.add('hidden');
            }
          });
        });
      });

      // Trigger click on first tab
      if (tabButtons[0]) {
        tabButtons[0].click();
      }
    }
  }

  ready(function () {
    initDesktopDropdowns();
    initMobileNav();
    initSearchModal();
    initScrollAnimations();
    initHideMiniTopOnScroll();
    initLogoSmoothScroll();

    // Initialize search results if on search page
    if (window.location.pathname.includes('search.html')) {
      initSearchResults();
    }

    // small: add hover-raise effect programmatically for keyboard users
    $$('.hover-raise').forEach(function (el) {
      el.addEventListener('focus', function () { el.classList.add('focused'); });
      el.addEventListener('blur', function () { el.classList.remove('focused'); });
    });
  });

})();
