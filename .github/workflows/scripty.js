// ============================
// COOKIE + SESSION HELPERS
// ============================

// Simple cookie helpers (for cookie consent, remember user, etc.)
function setCookie(name, value, days) {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "") + expires + "; path=/";
}

function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(";");
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === " ") c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) {
            return c.substring(nameEQ.length, c.length);
        }
    }
    return null;
}

function eraseCookie(name) {
    document.cookie = name + "=; Max-Age=-99999999; path=/";
}

// Session helpers (you can call startSession() from your login code in auth.js)
function startSession(username) {
    const now = new Date();
    sessionStorage.setItem("loggedInUser", username);
    sessionStorage.setItem("loginTime", now.toISOString());
}

function endSession() {
    sessionStorage.removeItem("loggedInUser");
    sessionStorage.removeItem("loginTime");
}

function getSessionInfo() {
    const user = sessionStorage.getItem("loggedInUser");
    const loginTimeStr = sessionStorage.getItem("loginTime");

    if (!user || !loginTimeStr) {
        return null;
    }

    const loginTime = new Date(loginTimeStr);
    const now = new Date();
    const diffMs = now - loginTime;

    const totalSeconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return {
        user,
        loginTime,
        durationText: `${minutes} min ${seconds} sec`
    };
}

// Main application functionality
document.addEventListener('DOMContentLoaded', function() {
    // Show home page by default
    showPage('home');
    
    // Initialize all functionality
    initNavigation();
    initSearch();
    initForms();
    initScrollTop();
    initAccessibility();
    initWordZoom();   // <-- NEW: initialize word zoom (EyeComfort)
    initCookieConsent(); // <-- NEW: initialize cookie consent banner
    
    // Load initial content
    loadPopularClasses();
    loadAllClasses();
    initMap();
});

// Requirement 11: Page Navigation and Scrolling
function initNavigation() {
    // Handle navigation clicks
    document.addEventListener('click', function(e) {
        if (e.target.matches('.nav-link') || e.target.matches('.page-link')) {
            e.preventDefault();
            const page = e.target.getAttribute('data-page');
            if (page) {
                showPage(page);
                
                // Update active nav link
                document.querySelectorAll('.nav-link').forEach(nav => {
                    nav.classList.remove('active');
                });
                e.target.classList.add('active');
            }
        }
    });
}

function showPage(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    
    // Show selected page
    const targetPage = document.getElementById(`${page}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Scroll to top
    window.scrollTo(0, 0);
}

// Requirement 3: Search Bar Functionality
function initSearch() {
    const searchBar = document.querySelector('.search-bar');
    if (searchBar) {
        searchBar.addEventListener('focus', function() {
            this.style.width = '100%';
        });
        
        searchBar.addEventListener('blur', function() {
            if (!this.value) {
                this.style.width = '50px';
            }
        });
        
        searchBar.addEventListener('input', function() {
            // Implement search functionality
            performSearch(this.value);
        });
    }
}

function performSearch(query) {
    if (query.length > 2) {
        console.log('Searching for:', query);
        // In a real application, this would make an API call
    }
}

// Requirement 11: Scroll to Top Functionality
function initScrollTop() {
    const scrollTopBtn = document.getElementById('scrollTop');
    
    if (!scrollTopBtn) return;

    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });
    
    scrollTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Keyboard support for scroll-top button
    scrollTopBtn.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    });
}

// Requirement 9: Map Initialization
function initMap() {
    const mapElement = document.getElementById('map');
    if (mapElement) {
        // Simple map placeholder - in real implementation, use Google Maps or Leaflet
        mapElement.innerHTML = `
            <div style="width:100%;height:100%;background:linear-gradient(135deg, #667eea 0%, #764ba2 100%);display:flex;align-items:center;justify-content:center;color:white;font-weight:600;">
                <div class="text-center">
                    <i class="fas fa-map-marker-alt fa-3x mb-3"></i>
                    <p>WorldGym Fitness Location</p>
                    <p>123 Fitness Street, Sports City</p>
                </div>
            </div>
        `;
    }
}

// Requirement 8: Accessibility Features
function initAccessibility() {
    // Add skip to main content link (only if not already present)
    if (!document.querySelector('.sr-only')) {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'sr-only';
        skipLink.textContent = 'Skip to main content';
        document.body.insertBefore(skipLink, document.body.firstChild);
    }
    
    // Add main content id if missing
    const contentArea = document.querySelector('.content-area');
    if (contentArea && !contentArea.id) {
        contentArea.id = 'main-content';
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // Close any open modals or menus
            const searchBar = document.querySelector('.search-bar');
            if (searchBar && document.activeElement === searchBar) {
                searchBar.blur();
            }
        }
    });
}

// Requirement 13: Text Limit Functionality
function initForms() {
    const messageInput = document.getElementById('message');
    const charCount = document.getElementById('char-count');
    
    if (messageInput && charCount) {
        messageInput.addEventListener('input', function() {
            const currentLength = this.value.length;
            charCount.textContent = currentLength;
            
            if (currentLength > 1000) {
                charCount.style.color = 'var(--primary-color)';
            } else {
                charCount.style.color = '#777';
            }
        });
    }
}

// Requirement 12: Image Hover Enhancement
function enhanceImageHover() {
    // Fixed selectors to match your HTML: .service-img and .trainer-img
    const images = document.querySelectorAll('.service-img img, .trainer-img img');
    images.forEach(img => {
        img.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1)';
        });
        
        img.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// ===== EyeComfort: Word-by-word zoom functionality =====
function initWordZoom() {
    // Any element with class "zoomable-text" will get split into clickable words
    const zoomContainers = document.querySelectorAll('.zoomable-text');
    if (!zoomContainers.length) return;

    zoomContainers.forEach(container => {
        // Avoid re-initializing the same element
        if (container.dataset.eyecomfortInitialized === 'true') return;

        const originalText = container.innerText;
        // Split into tokens but keep spaces as separate items
        const tokens = originalText.split(/(\s+)/);

        container.innerHTML = '';

        tokens.forEach(token => {
            if (!token.trim()) {
                // It's just spaces/newlines -> keep as text
                container.appendChild(document.createTextNode(token));
                return;
            }

            const span = document.createElement('span');
            span.textContent = token;
            span.classList.add('word-zoom-word');
            span.setAttribute('tabindex', '0');   // keyboard focusable
            span.setAttribute('role', 'button');  // announced as button
            span.setAttribute('aria-label', 'Zoom word: ' + token);

            // Click to zoom this word
            span.addEventListener('click', () => {
                setActiveWord(span);
            });

            // Enter / Space to zoom via keyboard
            span.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveWord(span);
                }
            });

            container.appendChild(span);
        });

        container.dataset.eyecomfortInitialized = 'true';
    });

    function setActiveWord(span) {
        const parent = span.parentElement;
        // Remove active from other words in the same container
        parent.querySelectorAll('.word-zoom-word').forEach(w => {
            w.classList.remove('word-zoom-active');
        });
        // Activate clicked/focused word
        span.classList.add('word-zoom-active');
    }
}

/* ============================
   COOKIE CONSENT BANNER
============================ */
function initCookieConsent() {
    const banner = document.getElementById("cookieConsent");
    if (!banner) return;

    const acceptBtn = document.getElementById("cookie-accept");
    const declineBtn = document.getElementById("cookie-decline");

    // If consent is already given/declined, don't show again
    const consent = getCookie("cookieConsent");
    if (!consent) {
        banner.style.display = "flex";
    }

    if (acceptBtn) {
        acceptBtn.addEventListener("click", function () {
            setCookie("cookieConsent", "accepted", 180); // 180 days
            banner.style.display = "none";
        });
    }

    if (declineBtn) {
        declineBtn.addEventListener("click", function () {
            setCookie("cookieConsent", "declined", 30); // 30 days
            banner.style.display = "none";
        });
    }
}

// Call this after loading dynamic content
setTimeout(enhanceImageHover, 1000);
