document.addEventListener('DOMContentLoaded', function() {
  // Mobile menu toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function() {
      navLinks.classList.toggle('active');
      this.setAttribute('aria-expanded', navLinks.classList.contains('active'));
    });
  }

  // Scroll reveal setup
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

  // Cart State & Drawer
  let cart = JSON.parse(localStorage.getItem('kuzapp_cart')) || [];
  const cartBtn = document.getElementById('cart-btn');
  const cartCount = document.getElementById('cart-count');

  // Create Cart Drawer Element dynamically if not present
  let cartDrawer = document.getElementById('cart-drawer');
  if (!cartDrawer) {
    cartDrawer = document.createElement('div');
    cartDrawer.id = 'cart-drawer';
    cartDrawer.className = 'drawer';
    cartDrawer.innerHTML = `
      <div class="overlay" id="cart-overlay"></div>
      <div class="drawer-content">
        <div class="drawer-head">
          <h3>Your Learning Cart</h3>
          <button class="icon-btn" id="cart-close" aria-label="Close Cart">×</button>
        </div>
        <div class="drawer-body" id="cart-items-container">
          <!-- Cart items injected here -->
        </div>
        <div class="drawer-foot">
          <div class="cart-total-row">
            <span>Total:</span>
            <strong id="cart-total-price">$0</strong>
          </div>
          <button class="btn btn-primary" id="checkout-btn">Proceed to Checkout</button>
        </div>
      </div>
    `;
    document.body.appendChild(cartDrawer);
  }

  const cartOverlay = document.getElementById('cart-overlay');
  const cartClose = document.getElementById('cart-close');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartTotalPrice = document.getElementById('cart-total-price');
  const checkoutBtn = document.getElementById('checkout-btn');

  function updateCartCount() {
    if (cartCount) {
      cartCount.textContent = cart.length;
    }
  }

  function saveCart() {
    localStorage.setItem('kuzapp_cart', JSON.stringify(cart));
    updateCartCount();
    renderCartDrawerItems();
  }

  function renderCartDrawerItems() {
    if (!cartItemsContainer) return;
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<div class="empty-state"><p>Your cart is empty.</p><a href="courses.html" class="btn btn-sm btn-primary">Explore Courses</a></div>';
      if (cartTotalPrice) cartTotalPrice.textContent = '$0';
      return;
    }

    let total = 0;
    cartItemsContainer.innerHTML = cart.map((item, index) => {
      total += item.price;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.title}</h4>
            <span class="price">$${item.price}</span>
          </div>
          <button class="btn btn-sm btn-ghost" onclick="window.removeFromCart(${index})">Remove</button>
        </div>
      `;
    }).join('');

    if (cartTotalPrice) {
      cartTotalPrice.textContent = `$${total}`;
    }
  }

  // Add this function to handle adding courses to cart
  window.addCourseToCart = function(courseId) {
    const course = KuzAppData.courses.find(c => c.id === courseId);
    if (course) {
      cart.push({
        id: course.id,
        title: course.title,
        price: course.price
      });
      saveCart();
      showToast('Course added to cart');
    }
  }
    if (!cartItemsContainer) return;
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<div class="empty-state"><p>Your cart is empty.</p><a href="courses.html" class="btn btn-sm btn-primary">Explore Courses</a></div>';
      if (cartTotalPrice) cartTotalPrice.textContent = '$0';
      return;
    }

    let total = 0;
    cartItemsContainer.innerHTML = cart.map((item, index) => {
      total += item.price;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.title}</h4>
            <span class="price">$${item.price}</span>
          </div>
          <button class="btn btn-sm btn-ghost" onclick="window.removeFromCart(${index})">Remove</button>
        </div>
      `;
    }).join('');

    if (cartTotalPrice) {
      cartTotalPrice.textContent = `$${total}`;
    }
  }

  window.removeFromCart = function(index) {
    cart.splice(index, 1);
    saveCart();
    showToast('Item removed from cart');
  };

  if (cartBtn) {
    cartBtn.addEventListener('click', () => {
      cartDrawer.classList.add('open');
      renderCartDrawerItems();
    });
  }

  if (cartClose) {
    cartClose.addEventListener('click', () => {
      cartDrawer.classList.remove('open');
    });
  }

  if (cartOverlay) {
    cartOverlay.addEventListener('click', () => {
      cartDrawer.classList.remove('open');
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Your cart is empty!');
        return;
      }
      showToast('Redirecting to secure checkout...');
      setTimeout(() => {
        cart = [];
        saveCart();
        cartDrawer.classList.remove('open');
        showToast('Enrollment successful! Welcome to KuzApp.');
      }, 1500);
    });
  }

  // Toast Notification System
  function showToast(message) {
    let toastWrap = document.getElementById('toast-wrap');
    if (!toastWrap) {
      toastWrap = document.createElement('div');
      toastWrap.id = 'toast-wrap';
      document.body.appendChild(toastWrap);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastWrap.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
  window.showToast = showToast;

  // Newsletter Form
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const email = this.elements.email ? this.elements.email.value : '';
      showToast('Thank you for subscribing to KuzApp!');
      this.reset();
    });
  }

  // Course Grid Rendering, Filter, Search, & Sort
  const courseGrid = document.getElementById('course-grid');
  const categoryFilter = document.getElementById('category-filter');
  const sortBy = document.getElementById('sort-by');
  const searchInput = document.getElementById('course-search');

  function renderCoursesList() {
    if (!courseGrid || typeof KuzAppData === 'undefined') return;

    let list = [...KuzAppData.courses];
    const selectedCategory = categoryFilter ? categoryFilter.value : 'all';
    const sortOrder = sortBy ? sortBy.value : 'popularity';
    const searchQuery = searchInput ? searchInput.value.toLowerCase().trim() : '';

    // Filter by category
    if (selectedCategory !== 'all') {
      list = list.filter(c => c.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      list = list.filter(c => c.title.toLowerCase().includes(searchQuery) || c.description.toLowerCase().includes(searchQuery));
    }

    // Sort
    if (sortOrder === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortOrder === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      list.sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    courseGrid.innerHTML = '';
    if (list.length === 0) {
      courseGrid.innerHTML = '<div class="empty-state" style="grid-column: 1/-1; text-align:center; padding: 40px;"><h3>No courses found</h3><p class="muted">Try adjusting your search or category filter.</p></div>';
      return;
    }

    list.forEach(course => {
      const card = document.createElement('article');
      card.className = 'card reveal reveal-visible';
      card.innerHTML = `
        <div class="card-media" style="--hue:${course.imageHue || 210}"></div>
        <div class="card-body">
          ${course.badge ? `<span class="badge">${course.badge}</span>` : ''}
          <h3>${course.title}</h3>
          <p>${course.description}</p>
          <div class="card-foot">
            <span class="price">$${course.price} ${course.originalPrice ? `<span class="original-price" style="text-decoration:line-through; color:var(--muted); font-size:0.9rem; margin-left:6px;">$${course.originalPrice}</span>` : ''}</span>
            <button class="btn btn-sm btn-primary" onclick="window.addCourseToCart(${course.id})">Add to Cart</button>
          </div>
        </div>
      `;
      courseGrid.appendChild(card);
    });
  }

  window.addCourseToCart = function(id) {
    const course = KuzAppData.courses.find(c => c.id === id);
    if (course) {
      cart.push(course);
      saveCart();
      showToast(`${course.title} added to cart!`);
    }
  };

  if (categoryFilter) categoryFilter.addEventListener('change', renderCoursesList);
  if (sortBy) sortBy.addEventListener('change', renderCoursesList);
  if (searchInput) searchInput.addEventListener('input', renderCoursesList);

  // Initial render on courses page or index page
  if (courseGrid) {
    if (window.location.pathname.includes('courses.html')) {
      renderCoursesList();
    } else {
      // On home page, show featured courses
      const featured = KuzAppData.courses.filter(c => c.badge);
      courseGrid.innerHTML = '';
      featured.forEach(course => {
        const card = document.createElement('article');
        card.className = 'card reveal reveal-visible';
        card.innerHTML = `
          <div class="card-media" style="--hue:${course.imageHue || 210}"></div>
          <div class="card-body">
            <span class="badge">${course.badge}</span>
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <div class="card-foot">
              <span class="price">$${course.price}</span>
              <button class="btn btn-sm btn-primary" onclick="window.addCourseToCart(${course.id})">Add to Cart</button>
            </div>
          </div>
        `;
        courseGrid.appendChild(card);
      });
    }
  }

  // Testimonials render
  const testimonialGrid = document.getElementById('testimonial-grid');
  if (testimonialGrid && typeof KuzAppData !== 'undefined') {
    testimonialGrid.innerHTML = KuzAppData.testimonials.map(t => `
      <article class="card reveal reveal-visible">
        <div class="card-body">
          <div class="rating">${'★'.repeat(t.rating)}</div>
          <p>"${t.text}"</p>
          <div class="card-foot" style="margin-top:16px;">
            <div class="avatar" style="--hue:${t.avatarHue || 140}; width:36px; height:36px; border-radius:50%; background:hsl(${t.avatarHue || 140}, 60%, 50%);"></div>
            <div>
              <h4 style="font-size:0.95rem; margin:0;">${t.name}</h4>
              <p class="muted" style="font-size:0.85rem; margin:0;">${t.role}</p>
            </div>
          </div>
        </div>
      </article>
    `).join('');
  }

  // TTS & AI Tutor Simulation
  const ttsToggle = document.getElementById('tts-toggle');
  let ttsEnabled = false;
  if (ttsToggle) {
    ttsToggle.addEventListener('click', function() {
      ttsEnabled = !ttsEnabled;
      this.classList.toggle('active', ttsEnabled);
      this.textContent = ttsEnabled ? '🔊 TTS Enabled' : '🔇 Enable TTS';
      showToast(ttsEnabled ? 'Speech Synthesis enabled for course modules.' : 'Speech Synthesis disabled.');
    });
  }

  const aiChatForm = document.getElementById('ai-chat-form');
  const aiChatInput = document.getElementById('ai-chat-input');
  const aiChatMessages = document.getElementById('ai-chat-messages');

  if (aiChatForm && aiChatInput && aiChatMessages) {
    aiChatForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const query = aiChatInput.value.trim();
      if (!query) return;

      // Append user message
      const userMsg = document.createElement('div');
      userMsg.className = 'chat-message user';
      userMsg.innerHTML = `<div class="msg-bubble">${query}</div>`;
      aiChatMessages.appendChild(userMsg);
      aiChatInput.value = '';
      aiChatMessages.scrollTop = aiChatMessages.scrollHeight;

      // Simulate AI response
      setTimeout(() => {
        const aiMsg = document.createElement('div');
        aiMsg.className = 'chat-message ai';
        
        let responseText = "That is an insightful question about " + query + ". In KuzApp's curriculum, we break this down into digestible concepts with interactive code sandboxes and AI quizzes.";
        if (query.toLowerCase().includes('python') || query.toLowerCase().includes('code')) {
          responseText = "Python is wonderful for AI and data science! Let's examine a quick example: `print('Hello KuzApp')`. Would you like a practice exercise on functions or loops?";
        } else if (query.toLowerCase().includes('price') || query.toLowerCase().includes('cost')) {
          responseText = "KuzApp offers flexible individual courses starting at $149, or our Unlimited Pass for $29/month with full access to all AI tutors and certificates.";
        }

        aiMsg.innerHTML = `<div class="msg-bubble">${responseText}</div>`;
        aiChatMessages.appendChild(aiMsg);
        aiChatMessages.scrollTop = aiChatMessages.scrollHeight;

        if (ttsEnabled && 'speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(responseText);
          window.speechSynthesis.speak(utterance);
        }
      }, 800);
    });
  }

  // Contact Form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      showToast('Thank you! Your message has been sent to our academic team.');
      this.reset();
    });
  }

  // Initial State
  updateCartCount();
});
