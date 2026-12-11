document.addEventListener('DOMContentLoaded', () => {
  // ----------------------------------------------------
  // CONFIGURATION: CLOUDINARY & DISCORD WEBHOOK
  // ----------------------------------------------------
  const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/ux8eh4yu/image/upload";
  const CLOUDINARY_UPLOAD_PRESET = "darastra_preset";
  const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1553452354173403226/hq5AMoGmkM1zG9IGoVUE4pi6Ll_7ivtXInufRrMEDb5F3zcYP75F9OqldIwcS7voDP5O";

  // ----------------------------------------------------
  // FIREBASE CONFIG & USER TOKEN
  // ----------------------------------------------------
  const firebaseConfig = {
    databaseURL: "https://jull-website-default-rtdb.asia-southeast1.firebasedatabase.app/"
  };

  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  const db = firebase.database();

  // ID Unik Pengguna
  let myUserToken = localStorage.getItem('my_comment_token');
  if (!myUserToken) {
    myUserToken = 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    localStorage.setItem('my_comment_token', myUserToken);
  }

  // ----------------------------------------------------
  // AUDIO & SPLASH SCREEN
  // ----------------------------------------------------
  const bgAudio = document.getElementById('bg-audio');
  const audioToggle = document.getElementById('audio-toggle');
  const audioIcon = document.getElementById('audio-icon');
  const splashScreen = document.getElementById('splash-screen');
  const mainContent = document.getElementById('main-content');
  
  let isPlaying = false;

  function toggleAudio() {
    if (isPlaying) {
      bgAudio.pause();
      audioIcon.className = 'fa-solid fa-volume-xmark';
      isPlaying = false;
    } else {
      bgAudio.play().then(() => {
        audioIcon.className = 'fa-solid fa-volume-high';
        isPlaying = true;
      }).catch(err => console.log("Audio blocked:", err));
    }
  }

  if (audioToggle) {
    audioToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAudio();
    });
  }

  if (splashScreen) {
    splashScreen.addEventListener('click', () => {
      splashScreen.classList.add('fade-out');
      if (mainContent) mainContent.classList.remove('hidden');
      if (!isPlaying) toggleAudio();
      setTimeout(() => { splashScreen.style.display = 'none'; }, 600);
    });
  }

  // ----------------------------------------------------
  // TAB NAVIGATION & SWIPE SUPPORT
  // ----------------------------------------------------
  const track = document.getElementById('swiper-track');
  const tabProfile = document.getElementById('tab-profile');
  const tabComments = document.getElementById('tab-comments');

  let currentPage = 0;
  let startX = 0;
  let isDragging = false;

  function setPage(index) {
    currentPage = index;
    if (track) track.style.transform = `translateX(${currentPage * -50}%)`;

    if (currentPage === 0) {
      if (tabProfile) tabProfile.classList.add('active');
      if (tabComments) tabComments.classList.remove('active');
    } else {
      if (tabComments) tabComments.classList.add('active');
      if (tabProfile) tabProfile.classList.remove('active');
    }
  }

  if (tabProfile) tabProfile.addEventListener('click', () => setPage(0));
  if (tabComments) tabComments.addEventListener('click', () => setPage(1));

  // Touch Swipe (Untuk Layar Sentuh / HP)
  if (track) {
    track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDragging = true;
    });

    track.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      isDragging = false;
      const diffX = e.changedTouches[0].clientX - startX;

      if (diffX < -50 && currentPage === 0) setPage(1);
      else if (diffX > 50 && currentPage === 1) setPage(0);
    });
  }

  // ----------------------------------------------------
  // ROTATING STATUS QUOTE (Tiap 5 Detik)
  // ----------------------------------------------------
  const rotatingQuotes = [
    "Thanatos Prin Atimian Dexamai",
    "Kleo's Aphthiton Eis Aei Menei",
    "Mēden Phobou, Mēden Hypochōrei"
  ];

  let quoteIndex = 0;
  const quoteEl = document.getElementById('rotating-quote');

  if (quoteEl) {
    quoteEl.textContent = rotatingQuotes[0];
  }

  setInterval(() => {
    if (quoteEl) {
      quoteEl.style.opacity = '0';
      setTimeout(() => {
        quoteIndex = (quoteIndex + 1) % rotatingQuotes.length;
        quoteEl.textContent = rotatingQuotes[quoteIndex];
        quoteEl.style.opacity = '1';
      }, 500);
    }
  }, 5000);

  // ----------------------------------------------------
  // DYNAMIC STATS COUNTER
  // ----------------------------------------------------
  let currentStats = {
    views: 1300000,
    followers: 17200,
    likes: 710200,
    cart: 295,
    analytics: 1150
  };

  const viewsEl = document.getElementById('stat-views');
  const followersEl = document.getElementById('stat-followers');
  const likesEl = document.getElementById('stat-likes');
  const cartEl = document.getElementById('stat-cart');
  const analyticsEl = document.getElementById('stat-analytics');

  function formatNumber(num, isCart = false) {
    if (isCart) {
      return `${Math.round(num)} +`;
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return Math.round(num).toString();
  }

  function updateStatsDynamic() {
    const randomChange = (base, maxChangePercent) => {
      const isUp = Math.random() > 0.5;
      const percent = (Math.random() * maxChangePercent) / 100;
      const change = base * percent;
      return isUp ? base + change : base - change;
    };

    currentStats.views = randomChange(currentStats.views, 0.5);
    currentStats.followers = randomChange(currentStats.followers, 0.2);
    currentStats.likes = randomChange(currentStats.likes, 0.4);
    currentStats.cart = randomChange(currentStats.cart, 1);
    currentStats.analytics = randomChange(currentStats.analytics, 0.8);

    const updates = [
      { el: viewsEl, val: formatNumber(currentStats.views) },
      { el: followersEl, val: formatNumber(currentStats.followers) },
      { el: likesEl, val: formatNumber(currentStats.likes) },
      { el: cartEl, val: formatNumber(currentStats.cart, true) },
      { el: analyticsEl, val: formatNumber(currentStats.analytics) }
    ];

    updates.forEach(item => {
      if (item.el) {
        item.el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        item.el.style.opacity = '0.3';
        item.el.style.transform = 'translateY(-2px)';
        
        setTimeout(() => {
          item.el.textContent = item.val;
          item.el.style.opacity = '1';
          item.el.style.transform = 'translateY(0)';
        }, 400);
      }
    });
  }

  setInterval(updateStatsDynamic, 5000);

  // ----------------------------------------------------
  // STAR RATING SELECTION LOGIC
  // ----------------------------------------------------
  let selectedRating = 5;
  const stars = document.querySelectorAll('.star-btn');

  stars.forEach(star => {
    star.addEventListener('click', () => {
      selectedRating = parseInt(star.getAttribute('data-rating'));
      updateStarsUI(selectedRating);
    });
  });

  function updateStarsUI(rating) {
    stars.forEach(s => {
      const starValue = parseInt(s.getAttribute('data-rating'));
      if (starValue <= rating) {
        s.classList.add('active');
      } else {
        s.classList.remove('active');
      }
    });
  }

  // Label foto yang diunggah
  const imageInput = document.getElementById('image-input');
  const fileLabelText = document.getElementById('file-label-text');

  if (imageInput) {
    imageInput.addEventListener('change', () => {
      if (imageInput.files && imageInput.files[0]) {
        fileLabelText.textContent = imageInput.files[0].name;
      } else {
        fileLabelText.textContent = "Unggah Foto (Opsional)";
      }
    });
  }

  // ----------------------------------------------------
  // PUBLIC COMMENT & RATING SYSTEM
  // ----------------------------------------------------
  const commentForm = document.getElementById('comment-form');
  const usernameInput = document.getElementById('username-input');
  const commentInput = document.getElementById('comment-input');
  const commentsList = document.getElementById('comments-list');
  const commentCountEl = document.getElementById('comment-count');
  const submitBtn = document.getElementById('submit-btn');
  const submitText = document.getElementById('submit-text');

  // Custom Modal Elements
  const deleteModal = document.getElementById('delete-modal');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');
  const modalConfirmBtn = document.getElementById('modal-confirm-btn');
  let selectedCommentKey = null;

  function openDeleteModal(key) {
    selectedCommentKey = key;
    if (deleteModal) deleteModal.classList.add('show');
  }

  function closeDeleteModal() {
    selectedCommentKey = null;
    if (deleteModal) deleteModal.classList.remove('show');
  }

  if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeDeleteModal);

  if (modalConfirmBtn) {
    modalConfirmBtn.addEventListener('click', () => {
      if (selectedCommentKey) {
        db.ref('comments/' + selectedCommentKey).remove()
          .then(() => closeDeleteModal())
          .catch(err => {
            alert("Gagal menghapus ulasan: " + err.message);
            closeDeleteModal();
          });
      }
    });
  }

  // Fungsi Unggah ke Cloudinary
  async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const response = await fetch(CLOUDINARY_URL, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Gagal mengunggah gambar ke Cloudinary');
    }

    const data = await response.json();
    return data.secure_url;
  }

  // Fungsi Kirim Webhook Discord
  async function sendDiscordWebhook(username, comment, rating, imageUrl) {
    const starsText = "⭐".repeat(rating);
    const embed = {
      title: "🌟 Ulasan & Rating Baru!",
      color: 10181046, // Warna Ungu/Sesuai Tema
      fields: [
        { name: "👤 Pengirim", value: username, inline: true },
        { name: "⭐ Rating", value: `${starsText} (${rating}/5)`, inline: true },
        { name: "💬 Ulasan", value: comment || "-" }
      ],
      timestamp: new Date().toISOString()
    };

    if (imageUrl) {
      embed.image = { url: imageUrl };
    }

    try {
      await fetch(DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ embeds: [embed] })
      });
    } catch (err) {
      console.error("Gagal mengirim webhook Discord:", err);
    }
  }

  // Submit Ulasan
  if (commentForm) {
    commentForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = usernameInput.value.trim();
      const text = commentInput.value.trim();
      const file = imageInput.files[0];

      if (!username || !text) return;

      submitBtn.disabled = true;
      submitText.textContent = "Mengirim...";

      let imageUrl = "";

      try {
        if (file) {
          imageUrl = await uploadToCloudinary(file);
        }

        const newCommentRef = db.ref('comments').push();
        await newCommentRef.set({
          username: username,
          text: text,
          rating: selectedRating,
          imageUrl: imageUrl,
          likes: {},
          userToken: myUserToken,
          timestamp: Date.now()
        });

        // Kirim Webhook ke Discord
        sendDiscordWebhook(username, text, selectedRating, imageUrl);

        // Reset Form
        commentInput.value = '';
        imageInput.value = '';
        if (fileLabelText) fileLabelText.textContent = "Unggah Foto (Opsional)";
        selectedRating = 5;
        updateStarsUI(5);

      } catch (err) {
        alert("Terjadi kesalahan saat mengirim: " + err.message);
        console.error(err);
      } finally {
        submitBtn.disabled = false;
        submitText.textContent = "Kirim Komentar & Rating";
      }
    });
  }

  // Realtime Comments Listener
  db.ref('comments').on('value', (snapshot) => {
    if (!commentsList) return;
    commentsList.innerHTML = '';
    const data = snapshot.val();

    if (!data) {
      commentsList.innerHTML = '<div class="loading-text">Belum ada ulasan. Jadi yang pertama!</div>';
      if (commentCountEl) commentCountEl.textContent = '0';
      return;
    }

    const commentKeys = Object.keys(data);
    const commentsArray = commentKeys.map(key => ({
      key: key,
      ...data[key]
    }));

    commentsArray.sort((a, b) => b.timestamp - a.timestamp);

    if (commentCountEl) commentCountEl.textContent = commentsArray.length;

    commentsArray.forEach(c => {
      const date = new Date(c.timestamp);
      const timeStr = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

      const isMyComment = c.userToken === myUserToken;
      const likesCount = c.likes ? Object.keys(c.likes).length : 0;
      const isLikedByMe = c.likes && c.likes[myUserToken];

      const ratingStars = '⭐'.repeat(c.rating || 5);

      const item = document.createElement('div');
      item.className = 'comment-item';
      item.innerHTML = `
        <div class="comment-user-row">
          <div>
            <span class="comment-user">@${escapeHtml(c.username)}</span>
            <span class="comment-rating-stars">${ratingStars}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="comment-time">${timeStr}</span>
            ${isMyComment ? `<button class="btn-delete-comment" data-key="${c.key}"><i class="fa-solid fa-trash"></i></button>` : ''}
          </div>
        </div>
        <p class="comment-text">${escapeHtml(c.text)}</p>
        ${c.imageUrl ? `<img src="${c.imageUrl}" class="comment-img" alt="Foto Ulasan" onclick="window.open('${c.imageUrl}', '_blank')">` : ''}
        <div class="comment-footer-actions">
          <button class="like-btn ${isLikedByMe ? 'liked' : ''}" data-key="${c.key}">
            <i class="fa-solid fa-heart"></i> <span>${likesCount}</span>
          </button>
        </div>
      `;
      commentsList.appendChild(item);
    });

    // Event Listener Hapus Ulasan
    document.querySelectorAll('.btn-delete-comment').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const commentKey = e.currentTarget.getAttribute('data-key');
        openDeleteModal(commentKey);
      });
    });

    // Event Listener Like/Unlike
    document.querySelectorAll('.like-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = e.currentTarget.getAttribute('data-key');
        const likeRef = db.ref(`comments/${key}/likes/${myUserToken}`);
        
        likeRef.once('value', snapshot => {
          if (snapshot.exists()) {
            likeRef.remove();
          } else {
            likeRef.set(true);
          }
        });
      });
    });

  }, (error) => {
    if (commentsList) commentsList.innerHTML = '<div class="loading-text">Gagal memuat data.</div>';
    console.error("Database Read Error:", error);
  });

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }
});

// ----------------------------------------------------
// ANIMATED TAB TITLE (Typewriter Effect)
// ----------------------------------------------------
const animatedTitleText = "Jull"; // Teks yang ingin ditambahkan animasi
const typingSpeed = 300;         // Kecepatan mengetik (ms)
const deletingSpeed = 200;       // Kecepatan menghapus (ms)
const pauseTime = 1500;          // Waktu jeda saat teks selesai diketik (ms)

let charIndex = 0;
let isDeleting = false;

function animateTitle() {
  // Ambil potongan teks dari awal sampai indeks sekarang
  const currentText = animatedTitleText.substring(0, charIndex);
  document.title = currentText || " "; // Jika kosong, beri spasi agar tab tidak menampilkan URL

  if (!isDeleting && charIndex < animatedTitleText.length) {
    charIndex++;
    setTimeout(animateTitle, typingSpeed);
  } else if (!isDeleting && charIndex === animatedTitleText.length) {
    // Teks sudah selesai diketik, tunggu sebentar lalu mulai hapus
    isDeleting = true;
    setTimeout(animateTitle, pauseTime);
  } else if (isDeleting && charIndex > 0) {
    charIndex--;
    setTimeout(animateTitle, deletingSpeed);
  } else if (isDeleting && charIndex === 0) {
    // Teks sudah habis dihapus, balik lagi mengetik
    isDeleting = false;
    setTimeout(animateTitle, typingSpeed);
  }
}

// Jalankan animasi judul tab
animateTitle();