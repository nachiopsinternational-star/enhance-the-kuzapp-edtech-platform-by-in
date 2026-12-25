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

    // Render courses
    courseGrid.innerHTML = list.map(course => {
      const badge = course.badge ? `<span class="badge">${course.badge}</span>` : '';
      const originalPrice = course.originalPrice ? `<span class="original-price">$${course.originalPrice}</span>` : '';
      return `
        <article class="card reveal">
          <div class="card-media" style="--hue:${course.imageHue}"></div>
          <div class="card-body">
            ${badge}
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <div class="rating">
              <span class="stars">${'★'.repeat(Math.floor(course.rating))}${'☆'.repeat(5 - Math.floor(course.rating))}</span>
              <span class="review-count">(${course.reviewsCount})</span>
            </div>
            <div class="card-foot">
              <span class="price">$${course.price} ${originalPrice}</span>
              <button class="btn btn-sm btn-primary" onclick="window.addCourseToCart(${course.id})">Add to Cart</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Initialize
  if (courseGrid) {
    renderCoursesList();

    if (categoryFilter) {
      categoryFilter.addEventListener('change', renderCoursesList);
    }

    if (sortBy) {
      sortBy.addEventListener('change', renderCoursesList);
    }

    if (searchInput) {
      searchInput.addEventListener('input', renderCoursesList);
    }
  }

  // Initialize cart count
  updateCartCount();
});