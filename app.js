document.addEventListener('DOMContentLoaded', function() {
  // Mobile menu toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  navToggle.addEventListener('click', function() {
    navLinks.classList.toggle('active');
    this.setAttribute('aria-expanded', navLinks.classList.contains('active'));
  });

  // Scroll reveal
  const revealElements = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealElements.forEach(element => {
    observer.observe(element);
  });

  // Cart functionality
  const cartBtn = document.getElementById('cart-btn');
  const cartCount = document.getElementById('cart-count');
  let cart = JSON.parse(localStorage.getItem('cart')) || [];

  function updateCartCount() {
    cartCount.textContent = cart.length;
  }

  cartBtn.addEventListener('click', function() {
    // Cart drawer will be implemented in a future step
    console.log('Cart button clicked');
  });

  // Newsletter form
  const newsletterForm = document.getElementById('newsletter-form');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const email = this.elements.email.value;
      // In a real app, you would send this to your backend
      console.log('Newsletter submission:', email);
      showToast('Thank you for subscribing to our newsletter!');
      this.reset();
    });
  }

  // Course grid
  const courseGrid = document.getElementById('course-grid');

  if (courseGrid) {
    const featuredCourses = KuzAppData.courses.filter(course => course.badge);
    featuredCourses.forEach(course => {
      const courseCard = document.createElement('article');
      courseCard.className = 'card reveal';
      courseCard.innerHTML = `
        <div class="card-media" style="--hue:${course.imageHue}"></div>
        <div class="card-body">
          ${course.badge ? `<span class="badge">${course.badge}</span>` : ''}
          <h3>${course.title}</h3>
          <p>${course.description}</p>
          <div class="card-foot">
            <span class="price">$${course.price} ${course.originalPrice ? `<span class="original-price">$${course.originalPrice}</span>` : ''}</span>
            <button class="btn btn-sm btn-primary" data-course-id="${course.id}">Add to Cart</button>
          </div>
        </div>
      `;
      courseGrid.appendChild(courseCard);
    });

    // Add event listeners to course buttons
    const courseButtons = courseGrid.querySelectorAll('.btn-primary');
    courseButtons.forEach(button => {
      button.addEventListener('click', function() {
        const courseId = parseInt(this.getAttribute('data-course-id'));
        const course = KuzAppData.courses.find(c => c.id === courseId);
        cart.push(course);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showToast(`${course.title} added to cart!`);
      });
    });
  }

  // Testimonial grid
  const testimonialGrid = document.getElementById('testimonial-grid');

  if (testimonialGrid) {
    KuzAppData.testimonials.forEach(testimonial => {
      const testimonialCard = document.createElement('article');
      testimonialCard.className = 'card reveal';
      testimonialCard.innerHTML = `
        <div class="card-body">
          <div class="rating">
            ${'<span class="star">★</span>'.repeat(testimonial.rating)}${'<span class="star muted">★</span>'.repeat(5 - testimonial.rating)}
          </div>
          <p>${testimonial.text}</p>
          <div class="card-foot">
            <div class="avatar" style="--hue:${testimonial.avatarHue}"></div>
            <div>
              <h4>${testimonial.name}</h4>
              <p class="muted">${testimonial.role}</p>
            </div>
          </div>
        </div>
      `;
      testimonialGrid.appendChild(testimonialCard);
    });
  }

  // Toast notifications
  function showToast(message) {
    const toastWrap = document.getElementById('toast-wrap');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastWrap.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3000);
  }

  // Initialize
  function init() {
    updateCartCount();
  }

  init();
});
  // Course filter and sort
  const categoryFilter = document.getElementById('category-filter');
  const sortBy = document.getElementById('sort-by');
  const courseModal = document.getElementById('course-modal');
  const courseModalOverlay = document.getElementById('course-modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalAddToCart = document.getElementById('modal-add-to-cart');
  const modalClose = document.getElementById('modal-close');
  const modalCloseBottom = document.getElementById('modal-close-bottom');

  let currentCourseId = null;

  function renderCourses(filter = 'all', sort = 'popularity') {
    const courseGrid = document.getElementById('course-grid');
    courseGrid.innerHTML = '';

    let filteredCourses = [...KuzAppData.courses];

    // Apply category filter
    if (filter !== 'all') {
      filteredCourses = filteredCourses.filter(course => course.category === filter);
    }

    // Apply sorting
    switch (sort) {
      case 'price-low':
        filteredCourses.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filteredCourses.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filteredCourses.sort((a, b) => b.rating - a.rating);
        break;
      case 'popularity':
      default:
        filteredCourses.sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    // Render courses
    filteredCourses.forEach(course => {
      const courseCard = document.createElement('article');
      courseCard.className = 'card reveal';
      courseCard.innerHTML = `
        <div class="card-media" style="--hue:${course.imageHue}"></div>
        <div class="card-body">
          ${course.badge ? `<span class="badge">${course.badge}</span>` : ''}
          <h3>${course.title}</h3>
          <p>${course.description}</p>
          <div class="card-foot">
            <span class="price">$${course.price} ${course.originalPrice ? `<span class="original-price">$${course.originalPrice}</span>` : ''}</span>
            <button class="btn btn-sm btn-primary" data-course-id="${course.id}">View Details</button>
          </div>
        </div>
      `;
      courseGrid.appendChild(courseCard);
    });

    // Add event listeners to course buttons
    const courseButtons = courseGrid.querySelectorAll('.btn-primary');
    courseButtons.forEach(button => {
      button.addEventListener('click', function() {
        const courseId = parseInt(this.getAttribute('data-course-id'));
        showCourseModal(courseId);
      });
    });
  }

  function showCourseModal(courseId) {
    const course = KuzAppData.courses.find(c => c.id === courseId);
    currentCourseId = courseId;

    modalTitle.textContent = course.title;
    modalBody.innerHTML = `
      <div class="course-modal-content">
        <div class="course-modal-media" style="--hue:${course.imageHue}"></div>
        <div class="course-modal-details">
          <div class="rating">
            ${'<span class="star">★</span>'.repeat(course.rating)}${'<span class="star muted">★</span>'.repeat(5 - course.rating)}
            <span class="muted">(${course.reviewsCount} reviews)</span>
          </div>
          <p>${course.description}</p>
          <p><strong>Origin:</strong> ${course.origin}</p>
          <p><strong>Duration:</strong> ${course.duration}</p>
          <p><strong>Level:</strong> ${course.level}</p>
          <p class="price">$${course.price} ${course.originalPrice ? `<span class="original-price">$${course.originalPrice}</span>` : ''}</p>
        </div>
      </div>
    `;

    courseModal.classList.add('active');
    courseModalOverlay.classList.add('active');
  }

  function closeCourseModal() {
    courseModal.classList.remove('active');
    courseModalOverlay.classList.remove('active');
  }

  if (categoryFilter && sortBy) {
    categoryFilter.addEventListener('change', function() {
      renderCourses(this.value, sortBy.value);
    });

    sortBy.addEventListener('change', function() {
      renderCourses(categoryFilter.value, this.value);
    });
  }

  if (modalAddToCart) {
    modalAddToCart.addEventListener('click', function() {
      const course = KuzAppData.courses.find(c => c.id === currentCourseId);
      cart.push(course);
      localStorage.setItem('cart', JSON.stringify(cart));
      updateCartCount();
      showToast(`${course.title} added to cart!`);
      closeCourseModal();
    });
  }

  if (modalClose || modalCloseBottom) {
    modalClose.addEventListener('click', closeCourseModal);
    modalCloseBottom.addEventListener('click', closeCourseModal);
  }

  if (courseModalOverlay) {
    courseModalOverlay.addEventListener('click', closeCourseModal);
  }

  // Initialize course grid
  if (document.getElementById('course-grid')) {
    renderCourses();
  }

  // AI Tutor Demo & TTS Simulation
  const aiChatWindow = document.getElementById('ai-chat-window');
  const aiInputForm = document.getElementById('ai-input-form');
  const aiUserInput = document.getElementById('ai-user-input');
  const ttsToggleSwitch = document.getElementById('tts-toggle-switch');
  const suggestionChips = document.querySelectorAll('.suggestion-chip');

  function speakText(text) {
    if (ttsToggleSwitch && ttsToggleSwitch.checked) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // stop previous speech
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      } else {
        console.log('Speech synthesis not supported in this browser.');
      }
    }
  }

  function appendAiMessage(sender, text) {
    if (!aiChatWindow) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = `ai-message ${sender}`;
    msgDiv.innerHTML = `
      <div class="avatar-sm">${sender === 'ai' ? '🤖' : '👤'}</div>
      <div class="message-content">
        <p>${text}</p>
      </div>
    `;
    aiChatWindow.appendChild(msgDiv);
    aiChatWindow.scrollTop = aiChatWindow.scrollHeight;

    if (sender === 'ai') {
      speakText(text);
    }
  }

  if (aiInputForm) {
    aiInputForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const question = aiUserInput.value.trim();
      if (!question) return;

      appendAiMessage('user', question);
      aiUserInput.value = '';

      // Simulate AI response
      setTimeout(() => {
        let reply = `That's a thoughtful question about "${question}". Kuzu AI recommends breaking it down into core logical components and practicing with our interactive exercises in the course catalog!`;
        if (question.toLowerCase().includes('python') || question.toLowerCase().includes('recursion')) {
          reply = `In Python, recursion occurs when a function calls itself. Every recursive function needs a base case to stop infinite loops! For example: def countdown(n): if n <= 0: return; print(n); countdown(n-1).`;
        } else if (question.toLowerCase().includes('quiz')) {
          reply = `Here is your quick quiz: What hook in React lets you manage state in functional components? A) useEffect, B) useState, C) useContext. Correct answer is B) useState!`;
        } else if (question.toLowerCase().includes('strategic')) {
          reply = `Core principles of strategic management include: 1) Environmental scanning, 2) Strategy formulation, 3) Strategy implementation, and 4) Evaluation and control.`;
        }
        appendAiMessage('ai', reply);
      }, 800);
    });
  }

  if (suggestionChips) {
    suggestionChips.forEach(chip => {
      chip.addEventListener('click', function() {
        const promptText = this.getAttribute('data-prompt');
        if (aiUserInput) {
          aiUserInput.value = promptText;
          aiInputForm.dispatchEvent(new Event('submit'));
        }
      });
    });
  }

  if (ttsToggleSwitch) {
    ttsToggleSwitch.addEventListener('change', function() {
      const statusSpan = this.nextElementSibling;
      if (statusSpan) {
        statusSpan.textContent = this.checked ? 'Enabled' : 'Disabled';
      }
      showToast(this.checked ? 'TTS Voice Synthesis Enabled' : 'TTS Voice Synthesis Disabled');
    });
  }

  // Contact form
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const name = this.elements.name.value;
      const email = this.elements.email.value;
      const subject = this.elements.subject.value;
      const message = this.elements.message.value;
      // In a real app, you would send this to your backend
      console.log('Contact form submission:', { name, email, subject, message });
      showToast('Thank you for your message. We will get back to you soon!');
      this.reset();
    });
  }

  // Toast notification
  function showToast(message) {
    const toastWrap = document.getElementById('toast-wrap');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastWrap.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  // Initialize the app
  function init() {
    // Mobile menu toggle
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');

    navToggle.addEventListener('click', function() {
      navLinks.classList.toggle('active');
      this.setAttribute('aria-expanded', navLinks.classList.contains('active'));
    });

    // Scroll reveal
    const revealElements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealElements.forEach(element => {
      observer.observe(element);
    });

    // Cart functionality
    const cartBtn = document.getElementById('cart-btn');
    const cartCount = document.getElementById('cart-count');
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    function updateCartCount() {
      cartCount.textContent = cart.length;
    }

    cartBtn.addEventListener('click', function() {
      // Cart drawer will be implemented in a future step
      console.log('Cart button clicked');
    });

    // Newsletter form
    const newsletterForm = document.getElementById('newsletter-form');

    if (newsletterForm) {
      newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.elements.email.value;
        // In a real app, you would send this to your backend
        console.log('Newsletter submission:', email);
        showToast('Thank you for subscribing to our newsletter!');
        this.reset();
      });
    }

    // Contact form
    const contactForm = document.getElementById('contact-form');

    if (contactForm) {
      contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = this.elements.name.value;
        const email = this.elements.email.value;
        const subject = this.elements.subject.value;
        const message = this.elements.message.value;
        // In a real app, you would send this to your backend
        console.log('Contact form submission:', { name, email, subject, message });
        showToast('Thank you for your message. We will get back to you soon!');
        this.reset();
      });
    }
  }

  init();
