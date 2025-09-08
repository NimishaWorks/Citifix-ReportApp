// Constants
const LOADING_DELAY = 800; // Reduced from 1000ms
const ANIMATION_DURATION = 600; // Reduced from 800ms

// Loading screen with improved performance
window.addEventListener("load", function () {
  requestAnimationFrame(() => {
    const loader = document.getElementById("loading");
    if (loader) {
      loader.style.opacity = "0";
      loader.addEventListener("transitionend", () => loader.remove(), { once: true });
    }
  });
});

// Theme toggle with local storage persistence
const toggle = document.getElementById("themeToggle");
if (toggle) {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    toggle.textContent = "☀️";
  }

  toggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    toggle.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

// Create report card helper function with optimized image handling
function createReportCard(report) {
  const card = document.createElement("div");
  card.className = "issue-card fade-in";
  card.setAttribute("data-zone", report.zone || "");
  card.setAttribute("data-problem", report.category || "");
  
  const sanitizedHTML = `
    <h3>📍 ${report.address}</h3>
    <p><strong>Category:</strong> ${report.category}</p>
    <p><strong>Description:</strong> ${report.description}</p>
    <p><strong>Anonymous:</strong> ${report.anonymous ? "Yes" : "No"}</p>
    <p><strong>Time:</strong> ${report.timestamp}</p>
    ${report.photos
      .map(photo => `<img src="${photo}" width="150" alt="Report image" loading="lazy" onerror="this.src='placeholder.jpg';this.alt='Image not available'" style="margin: 5px; border-radius:8px;">`)
      .join("")}
  `;
  
  card.innerHTML = sanitizedHTML;
  return card;
}

// Initialize all components
function initializeApp() {
  try {
    initializeStaticCards();
    initializeFAQs();
    initializeFilters();
    initializeScrollAnimations();
    initializeSmoothScrolling();
    loadReports();
    checkRequiredAnimations();
  } catch (error) {
    console.error("Initialization error:", error);
  }
}

// Load reports from localStorage
function loadReports() {
  try {
    const reports = JSON.parse(localStorage.getItem("reports")) || [];
    const container = document.getElementById("cardContainer");
    
    if (!container) return;

    if (reports.length > 0) {
      const fragment = document.createDocumentFragment();
      reports.reverse().forEach(report => {
        fragment.appendChild(createReportCard(report));
      });
      container.appendChild(fragment);
    }
  } catch (error) {
    console.error("Error loading reports:", error);
  }
}

// Scroll animations with IntersectionObserver
function initializeScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
  );

  document.querySelectorAll(".fade-in").forEach(el => observer.observe(el));
}

// FAQ Toggle with accessibility
function toggleFAQ(button) {
  const answer = button.nextElementSibling;
  const isExpanded = button.getAttribute("aria-expanded") === "true";

  document.querySelectorAll(".faq-question").forEach(q => {
    q.classList.remove("active");
    q.setAttribute("aria-expanded", "false");
    q.nextElementSibling.classList.remove("active");
    q.nextElementSibling.setAttribute("aria-hidden", "true");
  });

  if (!isExpanded) {
    button.classList.add("active");
    button.setAttribute("aria-expanded", "true");
    answer.classList.add("active");
    answer.setAttribute("aria-hidden", "false");
  }
}

// Optimized filters with debouncing
const debounce = (fn, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};

const applyFilters = debounce(() => {
  const filters = {
    zone: document.getElementById("zoneFilter")?.value || "",
    problem: document.getElementById("problemFilter")?.value || "",
    search: document.getElementById("searchArea")?.value.toLowerCase() || ""
  };

  const cards = document.querySelectorAll(".issue-card");
  let visibleCount = 0;

  cards.forEach(card => {
    const matches = {
      zone: !filters.zone || card.getAttribute("data-zone") === filters.zone,
      problem: !filters.problem || card.getAttribute("data-problem") === filters.problem,
      search: !filters.search || card.textContent.toLowerCase().includes(filters.search)
    };

    const isVisible = Object.values(matches).every(Boolean);
    
    card.style.display = isVisible ? "block" : "none";
    if (isVisible) {
      card.style.animation = `cardSlideIn ${ANIMATION_DURATION}ms ease-out ${visibleCount * 100}ms both`;
      visibleCount++;
    }
  });

  visibleCount === 0 ? showNoResultsMessage() : hideNoResultsMessage();
}, 300);

// Initialize static cards
function initializeStaticCards() {
  document.querySelectorAll('.issue-card').forEach(card => {
    card.classList.add('fade-in');
    card.addEventListener('click', function() {
      this.style.transform = 'scale(0.95)';
      setTimeout(() => this.style.transform = '', 150);
    });
  });
}

// Initialize filters
function initializeFilters() {
  ['zoneFilter', 'problemFilter', 'searchArea'].forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener('input', applyFilters);
    }
  });
}

// Initialize FAQ section
function initializeFAQs() {
  document.querySelectorAll('.faq-question').forEach(faq => {
    faq.setAttribute('aria-expanded', 'false');
    const answer = faq.nextElementSibling;
    if (answer) answer.setAttribute('aria-hidden', 'true');
  });
}

// Add required animations
function checkRequiredAnimations() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes cardSlideIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
}

// Initialize everything on DOM load
document.addEventListener("DOMContentLoaded", initializeApp);