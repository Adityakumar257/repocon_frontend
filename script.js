const loading = document.querySelector(".loading-screen");
if (loading) {
  const hideLoading = () => setTimeout(() => loading.classList.add("loaded"), 350);
  if (document.readyState === "complete") hideLoading();
  else window.addEventListener("load", hideLoading, { once:true });
  setTimeout(() => loading.classList.add("loaded"), 1200);
}

const footer = document.querySelector(".site-footer");
if (footer) {
  footer.className = "ropeway-footer";
  footer.innerHTML = `
    <div class="ropeway-stage" aria-label="Animated ropeway cable with moving cabins">
      <div class="ropeway-cable"></div>
      <div class="ropeway-cable-shadow"></div>
      <div class="ropeway-tower one"></div>
      <div class="ropeway-tower two"></div>
      <div class="ropeway-cabin-track">
        <span class="ropeway-cabin"><i></i></span>
        <span class="ropeway-cabin"><i></i></span>
        <span class="ropeway-cabin"><i></i></span>
        <span class="ropeway-cabin"><i></i></span>
      </div>
    </div>
    <div class="container ropeway-footer-grid">
      <div>
        <a class="footer-logo" href="index.html" aria-label="Ropecon Mobility home">
          <img src="assets/ropecon-logo.png" alt="Ropecon Mobility">
          <span><strong>ROPECON</strong><small>MOBILITY</small></span>
        </a>
        <p>From Ropeways Concept to Connectivity<br>Integrated Engineering, Construction &amp; Asset Management Services</p>
      </div>
      <div>
        <h3>Explore</h3>
        <nav class="footer-nav" aria-label="Footer navigation">
          <a href="index.html">Home</a><a href="about.html">About</a><a href="services.html">Services</a>
          <a href="lifecycle.html">Lifecycle</a><a href="projects.html">Sectors</a><a href="compliance.html">Compliance</a>
          <a href="contact.html">Contact</a><a href="manufacturing.html">Manufacturing &amp; Equipment</a><a href="careers.html">Careers</a>
          <a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms of Use</a>
          <a href="contact.html">Company profile (PDF) - available on request</a>
        </nav>
      </div>
      <div>
        <h3>Head office</h3>
        <address>Head Office &amp; Manufacturing Facility:<br>3/20, Site-2, Loni Road Industrial Area,<br>Mohan Nagar, Ghaziabad, Uttar Pradesh 201007, India</address>
        <p><a href="tel:+919953760072">+91-99537-60072</a><br><a href="mailto:Ropecon.Mobility@gmail.com">Ropecon.Mobility@gmail.com</a></p>
      </div>
      <div>
        <h3>Start a conversation</h3>
        <div class="footer-contact">
          <a href="contact.html"><span>↗</span>Project enquiries</a>
          <a href="contact.html"><span>CIN</span>U71100UW2026PTC260274</a>
          <a href="contact.html"><span>GSTIN</span>09AAQCR4573C1Z1</a>
          <a href="contact.html"><span>Udyam</span>UDYAM-UP-29-0267690 (Micro)</a>
        </div>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© 2026 ROPECON MOBILITY PRIVATE LIMITED. All rights reserved.</span>
      <a href="contact.html">Let’s build the connection ↗</a>
    </div>`;
  document.querySelectorAll(".year").forEach(el => el.textContent = new Date().getFullYear());

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "ROPECON MOBILITY PRIVATE LIMITED",
    "legalName": "ROPECON MOBILITY PRIVATE LIMITED",
    "url": "https://repoconfrontend.vercel.app/",
    "logo": "https://repoconfrontend.vercel.app/assets/ropecon-logo.png",
    "slogan": "From Ropeways Concept to Connectivity",
    "telephone": "+91-99537-60072",
    "email": "Ropecon.Mobility@gmail.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Head Office & Manufacturing Facility: 3/20, Site-2, Loni Road Industrial Area, Mohan Nagar",
      "addressLocality": "Ghaziabad",
      "addressRegion": "Uttar Pradesh",
      "postalCode": "201007",
      "addressCountry": "IN"
    }
  };
  const schemaScript = document.createElement("script");
  schemaScript.type = "application/ld+json";
  schemaScript.textContent = JSON.stringify(organizationSchema);
  document.head.appendChild(schemaScript);

  const serviceSelect = document.querySelector('#enquiry-form select[name="service"]');
  if (serviceSelect) {
    const requestedService = new URLSearchParams(location.search).get("service");
    if (requestedService) {
      [...serviceSelect.options].forEach(option => {
        if (decodeURIComponent(requestedService).toLowerCase() === option.textContent.trim().toLowerCase()) {
          serviceSelect.value = option.value;
        }
      });
    }
  }

  const enquiryForm = document.querySelector("#enquiry-form");
  if (enquiryForm) {
    enquiryForm.addEventListener("submit", async event => {
      event.preventDefault();
      if (!enquiryForm.reportValidity()) return;
      const status = enquiryForm.querySelector(".form-status");
      const submitButton = enquiryForm.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      status.textContent = "Sending your enquiry...";
      const formData = new FormData(enquiryForm);
      const payload = Object.fromEntries(formData.entries());
      payload.consent = formData.get("consent") === "on";
      const file = formData.get("attachment");
      if (file && file.size) {
        if (file.size > 5 * 1024 * 1024) {
          status.textContent = "Please attach a file smaller than 5 MB.";
          submitButton.disabled = false;
          return;
        }
        payload.attachment = {
          name: file.name,
          type: file.type,
          size: file.size,
          base64: await new Promise((resolve,reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
        };
      }
      try {
        const response = await fetch("/api/enquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("Submission could not be saved");
        const subject = encodeURIComponent(`Website enquiry - ${payload.service || "Ropeway enquiry"}`);
        const body = encodeURIComponent([
          `Name: ${payload.name}`,
          `Organisation: ${payload.organisation || "-"}`,
          `Designation: ${payload.designation || "-"}`,
          `Email: ${payload.email}`,
          `Phone: ${payload.phone}`,
          `Country: ${payload.country}`,
          `Service: ${payload.service}`,
          `Project location: ${payload.location || "-"}`,
          `Project stage: ${payload.stage}`,
          "",
          payload.message || ""
        ].join("\n"));
        status.textContent = "Thank you. Your enquiry has been received.";
        enquiryForm.reset();
        if (file && file.size) status.textContent += " The attachment will be included in the email client.";
        window.setTimeout(() => {
          window.location.href = `mailto:Ropecon.Mobility@gmail.com?subject=${subject}&body=${body}`;
        }, 700);
      } catch (error) {
        status.textContent = "We could not send the enquiry. Please email Ropecon.Mobility@gmail.com or call +91-99537-60072.";
      } finally {
        submitButton.disabled = false;
      }
    });
  }
}

const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".main-nav");
menuButton?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  document.body.classList.toggle("menu-open", open);
  menuButton.querySelector("span").textContent = open ? "CLOSE" : "MENU";
});
document.querySelectorAll(".video-pause").forEach(button => {
  const video = button.parentElement.querySelector("video");
  if (!video) return;
  button.addEventListener("click", () => {
    if (video.paused) {
      video.play().catch(() => {});
      button.textContent = "Pause";
      button.setAttribute("aria-label", "Pause background video");
    } else {
      video.pause();
      button.textContent = "Play";
      button.setAttribute("aria-label", "Play background video");
    }
  });
});
document.querySelectorAll(".year").forEach(el => el.textContent = new Date().getFullYear());

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer:fine)").matches;

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

const progress = document.querySelector(".scroll-progress");
const header = document.querySelector(".site-header");
const cinematicSections = [...document.querySelectorAll("[data-cinematic],.inner-hero")].map(section => ({
  section,
  bg: section.querySelector(".cinematic-bg"),
  rect: null
}));
let scrollFrame = 0;
function updateMotion() {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.width = `${docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0}%`;
  header?.classList.toggle("scrolled", window.scrollY > 120);
  cinematicSections.forEach(item => {
    item.rect = item.section.getBoundingClientRect();
    if (!item.rect || item.rect.bottom < 0 || item.rect.top > innerHeight || !item.bg) return;
    const p = (innerHeight - item.rect.top) / (innerHeight + item.rect.height);
    item.bg.style.transform = `translate3d(0,${(-4 - p * 6).toFixed(2)}%,0) scale(${(1.09 + p * 0.055).toFixed(3)})`;
  });
  scrollFrame = 0;
}
window.addEventListener("scroll", () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateMotion);
}, { passive:true });
updateMotion();

if (!prefersReduced && innerWidth > 900 && !matchMedia("(pointer:coarse)").matches) {
  let cursorX = innerWidth * 0.5;
  let cursorY = innerHeight * 0.5;
  let targetX = cursorX;
  let targetY = cursorY;
  let depthX = 0;
  let depthY = 0;
  let targetDepthX = 0;
  let targetDepthY = 0;
  let cursorScale = 1;
  let targetScale = 1;
  let motionFrame = 0;

  const premiumCursor = document.createElement("div");
  premiumCursor.className = "premium-cursor";
  premiumCursor.innerHTML = "<span></span>";
  document.body.appendChild(premiumCursor);

  document.querySelectorAll("a,button,.division-card,.project-card,.info-card").forEach(element => {
    element.addEventListener("mouseenter", () => {
      targetScale = 1.35;
      premiumCursor.classList.add("is-active");
    }, { passive:true });
    element.addEventListener("mouseleave", () => {
      targetScale = 1;
      premiumCursor.classList.remove("is-active");
    }, { passive:true });
  });

  const parallaxItems = cinematicSections.map(item => ({
    section: item.section,
    bg: item.section.querySelector(".cinematic-bg,.chapter-video"),
    content: item.section.querySelector(".hero-content,.inner-hero-content,.statement-content,.who-grid,.presence-grid,.responsibility-grid,.commitment-copy,.closing-content")
  }));

  function animatePointer() {
    cursorX += (targetX - cursorX) * 0.18;
    cursorY += (targetY - cursorY) * 0.18;
    depthX += (targetDepthX - depthX) * 0.1;
    depthY += (targetDepthY - depthY) * 0.1;
    cursorScale += (targetScale - cursorScale) * 0.14;
    premiumCursor.style.transform = `translate3d(${cursorX}px,${cursorY}px,0) translate(-50%, -50%) scale(${cursorScale})`;

    parallaxItems.forEach(item => {
      const rect = item.section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      if (item.bg) item.bg.style.translate = `${(depthX * 4).toFixed(2)}px ${(depthY * 3).toFixed(2)}px`;
      if (item.content) item.content.style.translate = `${(depthX * 2).toFixed(2)}px ${(depthY * 1.5).toFixed(2)}px`;
    });

    if (Math.abs(targetX - cursorX) > 0.25 || Math.abs(targetY - cursorY) > 0.25 ||
        Math.abs(targetDepthX - depthX) > 0.003 || Math.abs(targetDepthY - depthY) > 0.003 ||
        Math.abs(targetScale - cursorScale) > 0.005) {
      motionFrame = requestAnimationFrame(animatePointer);
    } else {
      motionFrame = 0;
    }
  }

  window.addEventListener("pointermove", event => {
    targetX = event.clientX;
    targetY = event.clientY;
    targetDepthX = (event.clientX / innerWidth - 0.5) * 2;
    targetDepthY = (event.clientY / innerHeight - 0.5) * 2;
    if (!motionFrame) motionFrame = requestAnimationFrame(animatePointer);
  }, { passive:true });

  window.addEventListener("mouseout", event => {
    if (event.relatedTarget) return;
    targetDepthX = 0;
    targetDepthY = 0;
    targetScale = 1;
    if (!motionFrame) motionFrame = requestAnimationFrame(animatePointer);
  }, { passive:true });
}

if (!prefersReduced) {
  const videoObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const video = entry.target;
      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { rootMargin: "150px 0px", threshold: 0.08 });
  document.querySelectorAll("video").forEach(video => videoObserver.observe(video));
}

document.querySelectorAll(".split-reveal").forEach(heading => {
  const nodes = [...heading.childNodes];
  heading.innerHTML = "";
  nodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part.trim()) {
          heading.append(document.createTextNode(part));
        } else {
          const span = document.createElement("span");
          span.className = "split-word";
          span.textContent = part;
          heading.append(span);
        }
      });
    } else if (node.tagName === "EM") {
      const em = document.createElement("em");
      node.textContent.split(/\s+/).forEach((part,index,array) => {
        if (index) em.append(document.createTextNode(" "));
        const span = document.createElement("span");
        span.className = "split-word";
        span.textContent = part;
        em.append(span);
      });
      heading.append(em);
    } else if (node.tagName === "BR") {
      heading.append(document.createElement("br"));
    } else {
      heading.append(node);
    }
  });
});


const transition = document.createElement("div");
transition.className = "page-transition";
document.body.appendChild(transition);
document.querySelectorAll('a[href$=".html"],a[href="index.html"]').forEach(link => {
  link.addEventListener("click", event => {
    const url = link.getAttribute("href");
    if (!url || link.target === "_blank") return;
    if (url === location.pathname.split("/").pop()) return;
    event.preventEvent?.();
    event.preventDefault();
    transition.style.transition = "transform .65s cubic-bezier(.75,0,.25,1)";
    transition.style.transform = "scaleY(1)";
    setTimeout(() => { window.location.href = url; }, 610);
  });
});

const gsapLoaded = new Promise(resolve => {
  if (prefersReduced) return resolve(false);
  const gsapScript = document.createElement("script");
  gsapScript.src = "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js";
  gsapScript.onload = () => {
    const triggerScript = document.createElement("script");
    triggerScript.src = "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js";
    triggerScript.onload = () => resolve(true);
    triggerScript.onerror = () => resolve(false);
    document.head.appendChild(triggerScript);
  };
  gsapScript.onerror = () => resolve(false);
  document.head.appendChild(gsapScript);
});

gsapLoaded.then(ready => {
  if (!ready || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray(".split-reveal").forEach(heading => {
    gsap.from(heading.querySelectorAll(".split-word"), {
      y: 80,
      opacity: 0,
      rotateX: -35,
      transformOrigin: "50% 100%",
      duration: 1.05,
      stagger: 0.035,
      ease: "power4.out",
      scrollTrigger: { trigger: heading, start: "top 78%", once: true }
    });
  });
  gsap.utils.toArray(".culture-image img").forEach(image => {
    gsap.to(image, {
      yPercent: 10,
      scale: 1.08,
      ease: "none",
      scrollTrigger: { trigger: image.closest(".culture-section"), start: "top bottom", end: "bottom top", scrub: 1.2 }
    });
  });
  gsap.utils.toArray(".expertise-list article").forEach((item,index) => {
    gsap.from(item, {
      x: index % 2 ? 70 : -70,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: item, start: "top 88%", once: true }
    });
  });
  const lenisScript = document.createElement("script");
  lenisScript.src = "https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js";
  lenisScript.onload = () => {
    if (window.Lenis) {
      const lenis = new Lenis({ lerp: 0.12, smoothWheel: true, wheelMultiplier: 0.7, syncTouch: false });
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      lenis.on("scroll", ScrollTrigger.update);
    }
  };
  document.head.appendChild(lenisScript);
  document.querySelectorAll(".hero-content,.inner-hero-content").forEach(content => {
    gsap.to(content, {
      y: -70,
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: content.closest("section"), start: "top top", end: "bottom top", scrub: 1 }
    });
  });
  gsap.utils.toArray(".statement-content h2,.closing-content h2,.section-heading h2,.info-card,.project-card").forEach(el => {
    gsap.from(el, {
      y: 70,
      opacity: 0,
      clipPath: "inset(15% 0 15% 0)",
      duration: 1.15,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });
  document.querySelectorAll(".page-grid,.division-grid,.project-list").forEach(grid => {
    gsap.from(grid.children, {
      y: 60,
      opacity: 0,
      stagger: 0.09,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: grid, start: "top 82%", once: true }
    });
  });
  document.querySelectorAll(".hero-content h1,.inner-hero-content h1").forEach(heading => {
    gsap.from(heading, {
      y: 55,
      opacity: 0,
      clipPath: "inset(0 0 100% 0)",
      duration: 1.25,
      ease: "power4.out",
      delay: 0.55
    });
  });

  ScrollTrigger.refresh();
});
