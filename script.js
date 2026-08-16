/* ==========================================
   OUR PRIVATE PAGES - JAVASCRIPT (BAHASA INDONESIA)
   ========================================== */

// Status Aplikasi & Inisialisasi Data
let currentUser = 'aji'; // 'aji' atau 'silvi'
let activeDiaryOwner = 'aji';
let currentEntryIndex = 0;

// Contoh entri awal jika LocalStorage kosong
const defaultAjiEntries = [
    {
        id: 1,
        owner: 'aji',
        date: '2026-08-16',
        title: 'Hal yang Tak Terucap',
        mood: '🤍 Tenang',
        content: 'Hari ini aku merasa sedikit lebih tenang. Terkadang kata-kata butuh waktu untuk tersusun, dan itu tidak apa-apa. Aku menghargai ruang sunyi yang kita miliki.',
        tags: ['#pikiran', '#hariIni'],
        visibility: 'private',
        favorite: true,
        pinned: true
    },
    {
        id: 2,
        owner: 'aji',
        date: '2026-08-15',
        title: 'Sebuah kesadaran kecil',
        mood: '😌 Lega',
        content: 'Tidak semuanya butuh jawaban instan. Pemahaman dimulai dengan jujur pada diri sendiri terlebih dahulu.',
        tags: ['#hubungan'],
        visibility: 'shared',
        favorite: false,
        pinned: false,
        response: 'Silvi: Aku setuju. Mengambil waktu membuat semuanya terasa lebih aman.'
    }
];

const defaultSilviEntries = [
    {
        id: 3,
        owner: 'silvi',
        date: '2026-08-16',
        title: 'Refleksi hari ini',
        mood: '❤️ Dicintai',
        content: 'Mengingat percakapan kopi kecil kita tadi. Itu membuatku tersenyum saat tidak menduganya.',
        tags: ['#senang', '#hariIni'],
        visibility: 'private',
        favorite: true,
        pinned: true
    },
    {
        id: 4,
        owner: 'silvi',
        date: '2026-08-14',
        title: 'Sesuatu yang belum pernah kukatakan',
        mood: '🤔 Bingung',
        content: 'Terkadang aku bertanya-tanya apakah aku sudah menjelaskan perasaanku dengan jelas. Aku senang bisa menuliskannya di sini.',
        tags: ['#perasaan'],
        visibility: 'shared',
        favorite: false,
        pinned: false,
        response: null
    }
];

const defaultUnsentLetters = [
    {
        id: 101,
        owner: 'aji',
        date: '2026-08-16',
        content: 'Dear Silvi,\n\nAda hal-hal yang ingin kukatakan, tapi aku belum tahu cara mengungkapkannya. Cuma ingin kamu tahu aku sangat menghargai kehadiranmu.',
        status: '🔒 Tidak Pernah Dikirim'
    }
];

const defaultStickyNotes = [
    { id: 1, text: 'Dia suka jalan-jalan ke alam.' },
    { id: 2, text: 'Cookies kelor favoritnya.' },
    { id: 3, text: 'Selalu butuh waktu tenang di pagi hari.' }
];

// Inisialisasi LocalStorage jika masih kosong
if (!localStorage.getItem('ajiEntries')) {
    localStorage.setItem('ajiEntries', JSON.stringify(defaultAjiEntries));
}
if (!localStorage.getItem('silviEntries')) {
    localStorage.setItem('silviEntries', JSON.stringify(defaultSilviEntries));
}
if (!localStorage.getItem('unsentLetters')) {
    localStorage.setItem('unsentLetters', JSON.stringify(defaultUnsentLetters));
}
if (!localStorage.getItem('stickyNotes')) {
    localStorage.setItem('stickyNotes', JSON.stringify(defaultStickyNotes));
}

// Fungsi untuk mendapatkan sapaan dinamis berdasarkan jam saat ini
function getDynamicGreeting(userName) {
    const hour = new Date().getHours();
    let timeGreeting = "Selamat malam";

    if (hour >= 4 && hour < 11) {
        timeGreeting = "Selamat pagi";
    } else if (hour >= 11 && hour < 15) {
        timeGreeting = "Selamat siang";
    } else if (hour >= 15 && hour < 18) {
        timeGreeting = "Selamat sore";
    }

    const userNameFormatted = userName.charAt(0).toUpperCase() + userName.slice(1);
    return `${timeGreeting}, ${userNameFormatted}.`;
}

// Pengaturan DOMContentLoaded & Pemasangan Event Listener Manual untuk Kartu Dashboard
document.addEventListener('DOMContentLoaded', () => {
    updateDashboardCounts();
    setupTypingEffect();
    setupCursorGlow();
    setupThemeToggle();

    // Atur sapaan dinamis saat halaman pertama kali dimuat
    const welcomeTitle = document.getElementById('welcomeDashboardTitle');
    if (welcomeTitle) {
        welcomeTitle.textContent = getDynamicGreeting(currentUser);
    }

    // Memasang event click secara aman via JS ke kartu-kartu dashboard agar pasti berfungsi
    setupDashboardCardListeners();
});

// Fungsi untuk memastikan kartu dasbor dapat diklik dengan andal
function setupDashboardCardListeners() {
    // Kita cari elemen berdasarkan teks judul di dalam kartu atau urutannya
    const cards = document.querySelectorAll('#dashboard-section .row.g-4 .col-md-3, #dashboard-section .row.g-4 .col-sm-6');
    
    if (cards.length >= 4) {
        // Kartu 1: Halaman Bersama
        cards[0].style.cursor = 'pointer';
        cards[0].onclick = () => showSection('shared-section');

        // Kartu 2: Surat Belum Terkirim
        cards[1].style.cursor = 'pointer';
        cards[1].onclick = () => showSection('unsent-section');

        // Kartu 3: Favorit
        cards[2].style.cursor = 'pointer';
        cards[2].onclick = () => showSection('favorites-section');

        // Kartu 4: Ruang Khusus
        cards[3].style.cursor = 'pointer';
        cards[3].onclick = () => showSection('tools-hub-section');
    }
}

// Efek Cahaya Kursor
function setupCursorGlow() {
    const glow = document.querySelector('.cursor-glow');
    if (!glow) return;
    document.addEventListener('mousemove', (e) => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
    });
}

// Efek Mengetik di Hero
function setupTypingEffect() {
    const textElement = document.getElementById('typingEffectText');
    if (!textElement) return;
    const phrases = ["Kadang lebih mudah menulis...", "...yang tak terucap dengan kata-kata."];
    let pIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        let currentPhrase = phrases[pIndex];
        if (isDeleting) {
            textElement.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            textElement.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 50 : 100;
        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            pIndex = (pIndex + 1) % phrases.length;
            speed = 500;
        }
        setTimeout(type, speed);
    }
    setTimeout(type, 1000);
}

// Tombol Tema (Dark/Light)
function setupThemeToggle() {
    const btn = document.getElementById('themeToggleBtn');
    const htmlEl = document.documentElement;
    if (!btn) return;
    btn.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-bs-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlEl.setAttribute('data-bs-theme', newTheme);
        btn.innerHTML = newTheme === 'dark' ? '<i class="bi bi-sun"></i> <span class="d-none d-sm-inline">Terang</span>' : '<i class="bi bi-moon-stars"></i> <span class="d-none d-sm-inline">Mode</span>';
    });
}

// Navigasi Antar Bagian (Section)
function showSection(sectionId) {
    const sections = document.querySelectorAll('.page-section');
    sections.forEach(sec => sec.classList.add('d-none'));

    let targetId = '';
    if (sectionId === 'landing') targetId = 'landing-section';
    else if (sectionId === 'dashboard') targetId = 'dashboard-section';
    else if (sectionId === 'reader' || sectionId === 'diary-reader') targetId = 'diary-reader-section';
    else if (sectionId === 'shared-section') targetId = 'shared-section';
    else if (sectionId === 'unsent-section') targetId = 'unsent-section';
    else if (sectionId === 'favorites-section') targetId = 'favorites-section';
    else if (sectionId === 'tools-hub-section') targetId = 'tools-hub-section';

    const target = document.getElementById(targetId);
    if (target) {
        target.classList.remove('d-none');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (sectionId === 'dashboard') updateDashboardCounts();
    if (sectionId === 'shared-section') renderSharedPages();
    if (sectionId === 'unsent-section') renderUnsentLetters();
    if (sectionId === 'favorites-section') renderFavorites();
    if (sectionId === 'tools-hub-section') renderStickyNotes();
}

function enterApp() {
    showSection('dashboard');
    showToast("Selamat datang kembali. Cukup tulis.");
}

// Ganti Pengguna
function switchUser(user) {
    currentUser = user;
    const userNameFormatted = user.charAt(0).toUpperCase() + user.slice(1);
    const labelEl = document.getElementById('currentActiveUserLabel');
    if (labelEl) labelEl.textContent = userNameFormatted;
    
    // Perbarui sapaan dinamis sesuai waktu saat ini
    const welcomeTitle = document.getElementById('welcomeDashboardTitle');
    if (welcomeTitle) {
        welcomeTitle.textContent = getDynamicGreeting(currentUser);
    }

    showToast(`Beralih ke sudut pandang ${userNameFormatted}.`);
    updateDashboardCounts();
}

// Perbarui Jumlah Entri di Dasbor
function updateDashboardCounts() {
    const ajiEntries = JSON.parse(localStorage.getItem('ajiEntries')) || [];
    const silviEntries = JSON.parse(localStorage.getItem('silviEntries')) || [];
    const unsent = JSON.parse(localStorage.getItem('unsentLetters')) || [];

    const ajiCountEl = document.getElementById('ajiPageCount');
    const silviCountEl = document.getElementById('silviPageCount');
    if (ajiCountEl) ajiCountEl.textContent = `${ajiEntries.length} halaman`;
    if (silviCountEl) silviCountEl.textContent = `${silviEntries.length} halaman`;
    
    const allEntries = [...ajiEntries, ...silviEntries];
    const sharedCount = allEntries.filter(e => e.visibility === 'shared').length;
    
    const sharedBadge = document.getElementById('sharedCountBadge');
    const unsentBadge = document.getElementById('unsentCountBadge');
    const favBadge = document.getElementById('favCountBadge');

    if (sharedBadge) sharedBadge.textContent = `${sharedCount} halaman`;
    if (unsentBadge) unsentBadge.textContent = `${unsent.length} surat`;

    const favCount = allEntries.filter(e => e.favorite).length;
    if (favBadge) favBadge.textContent = `${favCount} halaman`;
}

// Buka Buku Harian Pemilik Tertentu
function openDiaryOwner(owner) {
    activeDiaryOwner = owner;
    const titleOwnerEl = document.getElementById('readerTitleOwner');
    if (titleOwnerEl) {
        titleOwnerEl.textContent = `Buku Harian ${owner.charAt(0).toUpperCase() + owner.slice(1)}`;
    }
    showSection('diary-reader');
    loadDiaryEntriesIntoReader();
}

// Muat Entri Pembaca Buku
let activeReaderEntries = [];
function loadDiaryEntriesIntoReader() {
    const storageKey = activeDiaryOwner === 'aji' ? 'ajiEntries' : 'silviEntries';
    activeReaderEntries = JSON.parse(localStorage.getItem(storageKey)) || [];
    currentEntryIndex = 0;
    renderDiaryReaderView();
}

function renderDiaryReaderView() {
    const listContainer = document.getElementById('entryListContainer');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    if (activeReaderEntries.length === 0) {
        listContainer.innerHTML = `<p class="text-muted font-serif fst-italic text-center py-4">Belum ada entri. Klik '+ Tulis' untuk memulai.</p>`;
        clearCurrentPageDisplay();
        return;
    }

    activeReaderEntries.forEach((entry, idx) => {
        const item = document.createElement('div');
        item.className = `p-2 mb-2 rounded entry-list-item ${idx === currentEntryIndex ? 'active' : ''}`;
        item.innerHTML = `
            <div class="d-flex justify-content-between small">
                <span class="fw-bold">${entry.title || 'Tanpa Judul'}</span>
                <span class="text-muted">${entry.date}</span>
            </div>
            <div class="small text-muted text-truncate">${entry.content}</div>
        `;
        item.onclick = () => {
            currentEntryIndex = idx;
            renderDiaryReaderView();
        };
        listContainer.appendChild(item);
    });

    displayPageContent(currentEntryIndex);
}

function displayPageContent(index) {
    if (activeReaderEntries.length === 0) return;
    const entry = activeReaderEntries[index];

    document.getElementById('displayPageNum').textContent = `Halaman ${String(index + 1).padStart(2, '0')} dari ${String(activeReaderEntries.length).padStart(2, '0')}`;
    document.getElementById('displayPageDate').textContent = entry.date;
    document.getElementById('displayPageMoodBadge').textContent = entry.mood || '🤍 Tenang';
    document.getElementById('displayPageTitle').textContent = entry.title || 'Tanpa Judul';
    document.getElementById('displayPageContent').textContent = entry.content;
    
    const visText = entry.visibility === 'shared' ? '🤍 Dibagikan satu sama lain' : '🔒 Hanya kamu yang dapat membaca halaman ini.';
    document.getElementById('displayPageVisibility').textContent = visText;

    const favBtn = document.getElementById('btnToggleFav');
    if (favBtn) {
        favBtn.innerHTML = entry.favorite ? '<i class="bi bi-star-fill text-warning"></i>' : '<i class="bi bi-star"></i>';
    }
    
    const pinBtn = document.getElementById('btnTogglePin');
    if (pinBtn) {
        pinBtn.innerHTML = entry.pinned ? '<i class="bi bi-pin-fill text-danger"></i>' : '<i class="bi bi-pin"></i>';
    }
}

function clearCurrentPageDisplay() {
    const numEl = document.getElementById('displayPageNum');
    if (numEl) numEl.textContent = 'Halaman 00';
    document.getElementById('displayPageDate').textContent = '';
    document.getElementById('displayPageMoodBadge').textContent = '🤍 Tenang';
    document.getElementById('displayPageTitle').textContent = 'Tidak ada entri';
    document.getElementById('displayPageContent').textContent = 'Halamanmu akan muncul di sini.';
    document.getElementById('displayPageVisibility').textContent = '';
}

function changePage(direction) {
    if (activeReaderEntries.length === 0) return;
    currentEntryIndex += direction;
    if (currentEntryIndex < 0) currentEntryIndex = activeReaderEntries.length - 1;
    if (currentEntryIndex >= activeReaderEntries.length) currentEntryIndex = 0;
    renderDiaryReaderView();
}

// Filter Entri Buku Harian
function filterDiaryEntries() {
    const query = document.getElementById('diarySearchInput').value.toLowerCase();
    const tagFilter = document.getElementById('tagFilterSelect').value;

    const storageKey = activeDiaryOwner === 'aji' ? 'ajiEntries' : 'silviEntries';
    let allEntries = JSON.parse(localStorage.getItem(storageKey)) || [];

    activeReaderEntries = allEntries.filter(entry => {
        const matchesQuery = entry.title.toLowerCase().includes(query) || entry.content.toLowerCase().includes(query);
        const matchesTag = tagFilter === '' || (entry.tags && entry.tags.includes(tagFilter));
        return matchesQuery && matchesTag;
    });

    currentEntryIndex = 0;
    renderDiaryReaderView();
}

// Toggle Favorit & Pin Entri Aktif
function toggleCurrentFavorite() {
    if (activeReaderEntries.length === 0) return;
    const entry = activeReaderEntries[currentEntryIndex];
    entry.favorite = !entry.favorite;
    saveActiveReaderEntries();
    renderDiaryReaderView();
    showToast(entry.favorite ? 'Ditandai sebagai favorit ⭐' : 'Dihapus dari favorit');
}

function toggleCurrentPin() {
    if (activeReaderEntries.length === 0) return;
    const entry = activeReaderEntries[currentEntryIndex];
    entry.pinned = !entry.pinned;
    saveActiveReaderEntries();
    renderDiaryReaderView();
    showToast(entry.pinned ? 'Pikiran disematkan 📌' : 'Sematan dilepas');
}

function saveActiveReaderEntries() {
    const storageKey = activeDiaryOwner === 'aji' ? 'ajiEntries' : 'silviEntries';
    localStorage.setItem(storageKey, JSON.stringify(activeReaderEntries));
}

// Kontrol Modal Tulis
function openWriteModal() {
    const dateInput = document.getElementById('entryDate');
    if (dateInput) dateInput.valueAsDate = new Date();
    const modalEl = document.getElementById('writeEntryModal');
    if (modalEl) {
        const modal = new bootstrap.Modal(modalEl);
        modal.show();
    }
}

function saveDiaryEntry(event) {
    event.preventDefault();
    const date = document.getElementById('entryDate').value;
    const mood = document.getElementById('entryMood').value;
    const title = document.getElementById('entryTitle').value;
    const content = document.getElementById('entryContent').value;
    const tag = document.getElementById('entryTag').value;
    const isShared = document.getElementById('entryIsShared').checked;

    const newEntry = {
        id: Date.now(),
        owner: currentUser,
        date,
        title,
        mood,
        content,
        tags: [tag],
        visibility: isShared ? 'shared' : 'private',
        favorite: false,
        pinned: false,
        response: null
    };

    const storageKey = currentUser === 'aji' ? 'ajiEntries' : 'silviEntries';
    let entries = JSON.parse(localStorage.getItem(storageKey)) || [];
    entries.unshift(newEntry);
    localStorage.setItem(storageKey, JSON.stringify(entries));

    const modalEl = document.getElementById('writeEntryModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
    document.getElementById('diaryEntryForm').reset();

    showToast(isShared ? 'Halaman bersama berhasil disimpan 🤍' : 'Pikiranmu tersimpan dengan aman 🔒');
    updateDashboardCounts();

    const readerSec = document.getElementById('diary-reader-section');
    if (readerSec && !readerSec.classList.contains('d-none')) {
        openDiaryOwner(activeDiaryOwner);
    }
}

// Cek-in Cepat Harian
function quickCheckIn(moodText) {
    const newEntry = {
        id: Date.now(),
        owner: currentUser,
        date: new Date().toISOString().split('T')[0],
        title: `Cek-in Harian (${moodText})`,
        mood: moodText,
        content: `Perasaan saat cek-in hari ini: ${moodText}`,
        tags: ['#hariIni', '#perasaan'],
        visibility: 'private',
        favorite: false,
        pinned: false
    };
    const storageKey = currentUser === 'aji' ? 'ajiEntries' : 'silviEntries';
    let entries = JSON.parse(localStorage.getItem(storageKey)) || [];
    entries.unshift(newEntry);
    localStorage.setItem(storageKey, JSON.stringify(entries));
    showToast('Cek-in tersimpan ke buku harianmu 🔒');
    updateDashboardCounts();
}

// Bagian Halaman Bersama (Shared Pages)
function renderSharedPages() {
    const container = document.getElementById('sharedPagesContainer');
    if (!container) return;
    container.innerHTML = '';

    const aji = JSON.parse(localStorage.getItem('ajiEntries')) || [];
    const silvi = JSON.parse(localStorage.getItem('silviEntries')) || [];
    const allShared = [...aji, ...silvi].filter(e => e.visibility === 'shared');

    if (allShared.length === 0) {
        container.innerHTML = `<div class="text-center text-muted font-serif fst-italic py-5">Belum ada halaman bersama. Saat kamu memilih 'Bagikan satu sama lain', halaman akan muncul di sini.</div>`;
        return;
    }

    allShared.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'col-md-6';
        card.innerHTML = `
            <div class="card p-4 rounded-4 shadow-sm paper-texture h-100 d-flex flex-column justify-content-between">
                <div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="badge bg-soft-warm text-dark">Dari ${entry.owner.toUpperCase()}</span>
                        <span class="small text-muted">${entry.date}</span>
                    </div>
                    <span class="badge bg-light text-dark border mb-2">${entry.mood || '🤍 Tenang'}</span>
                    <h5 class="font-serif fw-bold text-warm-dark">${entry.title}</h5>
                    <p class="font-serif text-secondary">${entry.content}</p>
                    ${entry.response ? `<div class="p-3 bg-light rounded-3 mt-3 border-start border-3 border-warm"><small class="fw-bold d-block text-warm-dark">Tanggapan:</small><p class="small text-muted m-0 font-serif">${entry.response}</p></div>` : ''}
                </div>
                <div class="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
                    <span class="small text-muted font-handwriting fs-5">Pemahaman bersama</span>
                    <button class="btn btn-sm btn-outline-warm rounded-pill" onclick="promptResponse(${entry.id}, '${entry.owner}')">Tulis Tanggapan</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

function promptResponse(entryId, owner) {
    const responseText = prompt("Tulis tanggapan atau hal yang ingin kamu sampaikan:");
    if (!responseText) return;

    const storageKey = owner === 'aji' ? 'ajiEntries' : 'silviEntries';
    let entries = JSON.parse(localStorage.getItem(storageKey)) || [];
    const entry = entries.find(e => e.id === entryId);
    if (entry) {
        entry.response = `${currentUser.toUpperCase()}: ${responseText}`;
        localStorage.setItem(storageKey, JSON.stringify(entries));
        showToast('Tanggapan terkirim 🤍');
        renderSharedPages();
    }
}

// Surat Belum Terkirim & Mode Surat
function openLetterModal() {
    const salutation = document.getElementById('letterModalSalutation');
    const signoff = document.getElementById('letterSignoff');
    if (salutation) salutation.textContent = `Kepada Pasanganku,`;
    if (signoff) signoff.textContent = `Dengan jujur, ${currentUser.charAt(0).toUpperCase() + currentUser.slice(1)}`;
    
    const modalEl = document.getElementById('writeLetterModal');
    if (modalEl) {
        const modal = new bootstrap.Modal(modalEl);
        modal.show();
    }
}

function saveUnsentLetter(event) {
    event.preventDefault();
    const content = document.getElementById('letterContentInput').value;
    const newLetter = {
        id: Date.now(),
        owner: currentUser,
        date: new Date().toISOString().split('T')[0],
        content,
        status: '🔒 Tidak Pernah Dikirim'
    };

    let letters = JSON.parse(localStorage.getItem('unsentLetters')) || [];
    letters.unshift(newLetter);
    localStorage.setItem('unsentLetters', JSON.stringify(letters));

    const modalEl = document.getElementById('writeLetterModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
    document.getElementById('letterForm').reset();
    showToast('Surat tersimpan secara pribadi 🔒');
    updateDashboardCounts();
}

function renderUnsentLetters() {
    const container = document.getElementById('unsentLettersContainer');
    if (!container) return;
    container.innerHTML = '';
    const letters = JSON.parse(localStorage.getItem('unsentLetters')) || [];

    if (letters.length === 0) {
        container.innerHTML = `<div class="text-center text-muted font-serif fst-italic py-5">Belum ada surat yang disimpan di sini.</div>`;
        return;
    }

    letters.forEach(letter => {
        const card = document.createElement('div');
        card.className = 'col-md-6';
        card.innerHTML = `
            <div class="card p-4 rounded-4 shadow-sm paper-texture h-100">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge bg-secondary text-white">${letter.status}</span>
                    <span class="small text-muted">${letter.date}</span>
                </div>
                <p class="font-serif text-secondary fst-italic" style="white-space: pre-line;">${letter.content}</p>
                <div class="text-end mt-3">
                    <span class="font-handwriting fs-5 text-muted">Dengan jujur, ${letter.owner}</span>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Halaman Favorit
function renderFavorites() {
    const container = document.getElementById('favoritesContainer');
    if (!container) return;
    container.innerHTML = '';

    const aji = JSON.parse(localStorage.getItem('ajiEntries')) || [];
    const silvi = JSON.parse(localStorage.getItem('silviEntries')) || [];
    const allFavs = [...aji, ...silvi].filter(e => e.favorite);

    if (allFavs.length === 0) {
        container.innerHTML = `<div class="text-center text-muted font-serif fst-italic py-5">Belum ada halaman favorit. Klik ikon bintang ⭐ pada entri mana pun.</div>`;
        return;
    }

    allFavs.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'col-md-6';
        card.innerHTML = `
            <div class="card p-4 rounded-4 shadow-sm paper-texture h-100">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge bg-soft-warm text-dark">${entry.owner.toUpperCase()}</span>
                    <span class="small text-muted">${entry.date}</span>
                </div>
                <h5 class="font-serif fw-bold text-warm-dark">${entry.title}</h5>
                <p class="font-serif text-secondary">${entry.content}</p>
            </div>
        `;
        container.appendChild(card);
    });
}

// Catatan Tempel Memori
function renderStickyNotes() {
    const container = document.getElementById('stickyNotesContainer');
    if (!container) return;
    container.innerHTML = '';
    const stickies = JSON.parse(localStorage.getItem('stickyNotes')) || [];

    stickies.forEach(note => {
        const div = document.createElement('div');
        div.className = 'p-3 mb-2 rounded bg-soft-warm font-serif fst-italic shadow-sm';
        div.textContent = `“${note.text}”`;
        container.appendChild(div);
    });
}

function addMemorySticky() {
    const text = prompt("Tambahkan hal kecil yang ingin diingat:");
    if (!text) return;
    let stickies = JSON.parse(localStorage.getItem('stickyNotes')) || [];
    stickies.unshift({ id: Date.now(), text });
    localStorage.setItem('stickyNotes', JSON.stringify(stickies));
    renderStickyNotes();
    showToast('Catatan tempel disimpan 📌');
}

// Pertanyaan Hari Ini (QOTD)
function saveQotdAnswer() {
    const ansInput = document.getElementById('qotdAnswerInput');
    if (!ansInput) return;
    const ans = ansInput.value;
    if (!ans) return;
    localStorage.setItem(`qotd_${currentUser}`, ans);
    showToast('Jawaban QOTD disimpan secara pribadi 🔒');
    ansInput.value = '';
}

function revealQotdAnswers() {
    const ajiAns = localStorage.getItem('qotd_aji') || 'Aji belum menjawab.';
    const silviAns = localStorage.getItem('qotd_silvi') || 'Silvi belum menjawab.';
    const resultBox = document.getElementById('qotdRevealResult');
    if (resultBox) {
        resultBox.classList.remove('d-none');
        resultBox.innerHTML = `
            <strong>Jawaban Aji:</strong> ${ajiAns}<br>
            <strong>Jawaban Silvi:</strong> ${silviAns}
        `;
    }
}

// Helper Notifikasi Toast
function showToast(message) {
    const toastEl = document.getElementById('liveToast');
    const msgEl = document.getElementById('toastMessage');
    if (toastEl && msgEl) {
        msgEl.textContent = message;
        const toast = new bootstrap.Toast(toastEl);
        toast.show();
    }
}