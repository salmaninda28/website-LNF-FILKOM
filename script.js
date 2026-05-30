// ============================================================
// 1. DATABASE & INITIALIZATION SYSTEM (LocalStorage)
// ============================================================

// Data Default Awal (Mock Data) sesuai dengan struktur data kamu
let items = [
    {
        id: 1,
        nama: 'Kunci Motor',
        lokasi: 'Gedung G-2.1',
        tanggal: '16 April 2026',
        deskripsi: 'Kunci motor dengan gantungan kunci berbentuk boneka beruang warna cokelat.',
        wa: '081234567890',
        foto: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&q=80',
        status: 'hilang',
        kodeRahasia: '123',
    },
    {
        id: 2,
        nama: 'Dompet Hitam',
        lokasi: 'Kantin Utara',
        tanggal: '15 April 2026',
        deskripsi: 'Dompet kulit warna hitam, ada KTM di dalamnya.',
        wa: '081298765432',
        status: 'hilang',
        kodeRahasia: '',
        foto: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80'
    },
    {
        id: 6,
        nama: 'Kacamata',
        lokasi: 'Gedung F-3.2',
        tanggal: '11 April 2026',
        deskripsi: 'Kacamata minus frame kotak warna silver.',
        wa: '087712345678',
        status: 'hilang',
        kodeRahasia: '',
        foto: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=400&q=80'
    },
];

let showAll = false;
let uploadedFiles = { hilang: [], temuan: [] };
let tipeLaporan = 'hilang';

function saveItemsToStorage() {
    localStorage.setItem('lf_items', JSON.stringify(items));
}

function loadItemsFromStorage() {
    const saved = localStorage.getItem('lf_items');
    if (saved) {
        items = JSON.parse(saved);
    } else {
        saveItemsToStorage();
    }
}
loadItemsFromStorage();

// ============================================================
// 2. TOGGLE FORM MANAGEMENT
// ============================================================
function setTipe(tipe) {
    tipeLaporan = tipe;
    const formHilang = document.getElementById('form-hilang');
    const formTemuan = document.getElementById('form-temuan');
    const btnHilang = document.getElementById('btn-tipe-hilang');
    const btnTemuan = document.getElementById('btn-tipe-temuan');

    if (!formHilang || !formTemuan) return;

    if (tipe === 'hilang') {
        formHilang.classList.remove('hidden');
        formTemuan.classList.add('hidden');
        btnHilang.className = 'px-6 py-2.5 rounded-full font-semibold text-sm bg-[#F09B37] text-white transition-all';
        btnTemuan.className = 'px-6 py-2.5 rounded-full font-semibold text-sm bg-gray-100 text-gray-400 transition-all';
    } else {
        formTemuan.classList.remove('hidden');
        formHilang.classList.add('hidden');
        btnTemuan.className = 'px-6 py-2.5 rounded-full font-semibold text-sm bg-[#F09B37] text-white transition-all';
        btnHilang.className = 'px-6 py-2.5 rounded-full font-semibold text-sm bg-gray-100 text-gray-400 transition-all';
    }
}

// Kalender Picker Lifecycle Binder
if (document.getElementById('tanggal-hilang')) {
    flatpickr('#tanggal-hilang', { locale: 'id', dateFormat: 'd F Y', maxDate: 'today' });
}
if (document.getElementById('tanggal-temuan')) {
    flatpickr('#tanggal-temuan', { locale: 'id', dateFormat: 'd F Y', maxDate: 'today' });
}

// ============================================================
// 3. RENDER KARTU & GRID ENGINE
// ============================================================
function createCard(item, animate = false) {
    const isDitemukan = item.status === 'ditemukan';
    return `
    <div class="item-card relative ${isDitemukan ? 'bg-gray-100 opacity-75' : 'bg-white'} rounded-2xl overflow-hidden shadow-md border border-gray-100 ${animate ? 'card-new' : ''}">
        <div class="h-44 bg-gray-100 overflow-hidden relative">
            <img src="${item.foto || 'https://images.unsplash.com/photo-155861666-fcd25c85cd64?auto=format&fit=crop&q=80&w=400'}" alt="${item.nama}" class="w-full h-full object-cover">
            ${isDitemukan ? `
            <div class="absolute top-3 right-3 z-10 bg-green-600 text-white text-xs px-3 py-1 rounded-full font-semibold">
                FOUND
            </div>` : ''}
        </div>
        <div class="p-4">
            <h3 class="font-bold text-base mb-1">${item.nama}</h3>
            <p class="flex items-center gap-1 text-gray-500 text-xs">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                ${item.lokasi}
            </p>
            <p class="flex items-center gap-1 text-gray-400 text-xs mt-1 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
                ${item.tanggal}
            </p>
            <a href="detail-barang.html?id=${item.id}" class="inline-block bg-[#F09B37] text-white px-4 py-1.5 rounded-full hover:shadow-md hover:shadow-[#F09B37]/30 transition-all font-semibold text-xs">
                lihat detail
            </a>
        </div>
    </div>`;
}

function renderItems(list, gridId, limit = null, animate = false) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    const data = limit ? list.slice(0, limit) : list;
    grid.innerHTML = data.map(item => createCard(item, animate)).join('');
}

function filterItems() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const filtered = items.filter(item =>
        item.nama.toLowerCase().includes(query) || item.lokasi.toLowerCase().includes(query)
    );
    renderItems(filtered, 'items-grid', 2);
    if (showAll) { renderItems(filtered, 'all-items-grid'); }
}

function showAllItems(e) {
    if (e) e.preventDefault();
    showAll = true;
    const section = document.getElementById('semua-barang');
    if (section) {
        section.classList.remove('hidden');
        renderItems(items, 'all-items-grid');
        setTimeout(() => { section.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
    }
}

function hideAllItems() {
    showAll = false;
    const section = document.getElementById('semua-barang');
    if (section) section.classList.add('hidden');
    const bSection = document.getElementById('barang-section');
    if (bSection) bSection.scrollIntoView({ behavior: 'smooth' });
}

// ============================================================
// 4. IMAGE UPLOAD HANDLING (DRAG, DROP, CLICK)
// ============================================================
function handleFileSelect(event, tipe) {
    const files = Array.from(event.target.files);
    if (files.length > 0) previewFiles(files, tipe);
}

function handleDragOver(e, tipe) {
    e.preventDefault();
    const zone = document.getElementById(`upload-zone-${tipe}`);
    if (zone) zone.classList.add('drag-over');
}

function handleDragLeave(e, tipe) {
    const zone = document.getElementById(`upload-zone-${tipe}`);
    if (zone) zone.classList.remove('drag-over');
}

function handleDrop(e, tipe) {
    e.preventDefault();
    const zone = document.getElementById(`upload-zone-${tipe}`);
    if (zone) zone.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    if (files.length > 0) previewFiles(files, tipe);
}

function previewFiles(files, tipe) {
    uploadedFiles[tipe] = [];
    const container = document.getElementById(`preview-container-${tipe}`);
    const placeholder = document.getElementById(`placeholder-${tipe}`);
    if (!container) return;

    container.innerHTML = '';
    placeholder.classList.add('hidden');
    container.classList.remove('hidden');

    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedFiles[tipe].push(e.target.result);
            const img = document.createElement('img');
            img.src = e.target.result;
            img.className = 'w-full h-28 object-cover rounded-xl';
            container.appendChild(img);
        };
        reader.readAsDataURL(file);
    });
}

// ============================================================
// 5. SUBMIT & RESET FORM HANDLING
// ============================================================
function submitItem(tipe) {
    let nama, lokasi, tanggal, wa, deskripsi, kode;

    if (tipe === 'hilang') {
        nama = document.getElementById('nama-hilang').value.trim();
        lokasi = 'Belum diketahui';
        tanggal = document.getElementById('tanggal-hilang').value.trim();
        wa = document.getElementById('wa-hilang').value.trim();
        deskripsi = document.getElementById('deskripsi-hilang').value.trim();
        kode = '';
    } else {
        nama = document.getElementById('nama-temuan').value.trim();
        lokasi = document.getElementById('lokasi-temuan').value.trim();
        tanggal = document.getElementById('tanggal-temuan').value.trim();
        wa = document.getElementById('wa-temuan').value.trim();
        deskripsi = document.getElementById('deskripsi-temuan').value.trim();
        kode = document.getElementById('kode-temuan').value.trim();
    }

    if (!nama || !tanggal || !wa) {
        showToast('⚠ Mohon lengkapi data wajib!', '#e74c3c');
        return;
    }

    const newItem = {
        id: Date.now(),
        nama,
        lokasi,
        tanggal,
        deskripsi,
        wa,
        foto: uploadedFiles[tipe][0] || null,
        status: 'hilang', // Default state awal
        kodeRahasia: kode,
        tipe: tipe
    };

    items.unshift(newItem);
    saveItemsToStorage();

    renderItems(items, 'items-grid', 2, true);
    if (showAll) { renderItems(items, 'all-items-grid', null, true); }

    resetForm();
    showToast('✓ Barang berhasil dilaporkan!');

    const bSection = document.getElementById('barang-section');
    if (bSection) {
        setTimeout(() => { bSection.scrollIntoView({ behavior: 'smooth' }); }, 600);
    }
}

function resetForm() {
    const ids = [
        'nama-hilang', 'tanggal-hilang', 'wa-hilang', 'deskripsi-hilang',
        'nama-temuan', 'lokasi-temuan', 'tanggal-temuan', 'wa-temuan', 'deskripsi-temuan', 'kode-temuan'
    ];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    uploadedFiles = { hilang: [], temuan: [] };

    ['hilang', 'temuan'].forEach(tipe => {
        const container = document.getElementById(`preview-container-${tipe}`);
        const placeholder = document.getElementById(`placeholder-${tipe}`);
        if (container) { container.innerHTML = ''; container.classList.add('hidden'); }
        if (placeholder) { placeholder.classList.remove('hidden'); }
    });
}

// ============================================================
// 6. DETAIL PAGE & STRUCTURAL COMMENT SYSTEM
// ============================================================
let commentsData = {};

function loadCommentsFromStorage() {
    const saved = localStorage.getItem('lf_comments');
    if (saved) {
        commentsData = JSON.parse(saved);
    } else {
        commentsData = {
            1: [
                { nama: 'Andi Jati', teks: 'Terima kasih infonya kak!', waktu: '27 April 2026' },
                { nama: 'Rina Sari', teks: 'Apakah itu punya saya? punyaku jg hilang di lantai 2.', waktu: '27 April 2026' },
            ]
        };
        localStorage.setItem('lf_comments', JSON.stringify(commentsData));
    }
}
function saveCommentsToStorage() {
    localStorage.setItem('lf_comments', JSON.stringify(commentsData));
}
loadCommentsFromStorage();

function loadDetailPage() {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const item = items.find(i => i.id === id);

    if (!item) {
        const namaEl = document.getElementById('detail-nama');
        if (namaEl) namaEl.textContent = 'Barang tidak ditemukan';
        return;
    }

    document.getElementById('detail-nama').textContent = item.nama;
    document.getElementById('detail-lokasi').textContent = item.lokasi;
    document.getElementById('detail-tanggal').textContent = item.tanggal;
    document.getElementById('detail-deskripsi').textContent = item.deskripsi || 'Tidak ada deskripsi tambahan.';

    const foto = document.getElementById('detail-foto');
    if (foto) {
        foto.src = item.foto || 'https://images.unsplash.com/photo-155861666-fcd25c85cd64?auto=format&fit=crop&q=80&w=800';
        foto.alt = item.nama;
    }

    const btnWa = document.getElementById('btn-wa');
    const btnFound = document.getElementById('btn-found');

    if (item.status === 'ditemukan') {
        if (btnWa) {
            btnWa.removeAttribute('href');
            btnWa.innerHTML = 'Barang Sudah Ditemukan / Selesai Claim';
            btnWa.className = "flex items-center justify-center gap-2 bg-gray-300 text-gray-500 px-6 py-4 rounded-full font-bold text-sm pointer-events-none cursor-not-allowed w-full";
        }
        if (btnFound) btnFound.classList.add('hidden');
    } else {
        if (btnWa) {
            if (item.wa && item.wa.trim() !== '') {
                let nomor = item.wa.trim().replace(/\D/g, '');
                if (nomor.startsWith('0')) nomor = '62' + nomor.slice(1);
                btnWa.href = `https://wa.me/${nomor}?text=${encodeURIComponent('Halo, saya ingin menanyakan tentang barang "' + item.nama + '" di L&F FILKOM.')}`;
            } else {
                btnWa.removeAttribute('href');
                btnWa.innerHTML = 'Nomor WA tidak tersedia';
                btnWa.className = "flex items-center justify-center gap-2 bg-gray-200 text-gray-400 px-6 py-4 rounded-full font-bold text-sm pointer-events-none cursor-not-allowed w-full";
            }
        }
        // Sembunyikan tombol klaim kode rahasia jika pelapor/penemu tidak mengeset kode rahasia dari awal
        if (btnFound && (!item.kodeRahasia || item.kodeRahasia.trim() === '')) {
            btnFound.classList.add('hidden');
        }
    }

    renderComments(id);
}

const avatarSVG = `
<div class="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0 mt-0.5">
    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
    </svg>
</div>`;

function renderComments(itemId, animateLast = false) {
    const list = document.getElementById('comments-list');
    const noComments = document.getElementById('no-comments');
    if (!list) return;

    const komentar = commentsData[itemId] || [];
    if (komentar.length === 0) {
        list.innerHTML = '';
        if (noComments) noComments.classList.remove('hidden');
        return;
    }

    if (noComments) noComments.classList.add('hidden');
    list.innerHTML = komentar.map((k, index) => `
        <div class="flex items-start gap-4 py-4 ${index > 0 ? 'border-t border-gray-200' : ''} ${animateLast && index === komentar.length - 1 ? 'comment-new' : ''}">
            ${avatarSVG}
            <div class="flex-1">
                <div class="flex items-center justify-between mb-1">
                    <h4 class="font-semibold text-gray-800 text-sm">${k.nama}</h4>
                    <span class="text-xs text-gray-400">${k.waktu}</span>
                </div>
                <p class="text-gray-600 text-sm leading-relaxed">${k.teks}</p>
            </div>
        </div>
    `).join('');
}

function submitComment() {
    const params = new URLSearchParams(window.location.search);
    const itemId = parseInt(params.get('id'));
    const namaEl = document.getElementById('comment-name');
    const teksEl = document.getElementById('comment-text');

    if (!namaEl || !teksEl) return;
    const nama = namaEl.value.trim();
    const teks = teksEl.value.trim();

    if (!nama || !teks) {
        showToast('⚠ Isi nama dan komentar dulu ya!', '#e74c3c');
        return;
    }

    const komentarBaru = {
        nama,
        teks,
        waktu: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    };

    if (!commentsData[itemId]) commentsData[itemId] = [];
    commentsData[itemId].push(komentarBaru);
    saveCommentsToStorage();

    renderComments(itemId, true);
    namaEl.value = '';
    teksEl.value = '';
    showToast('✓ Komentar berhasil dikirim!');
}

// ============================================================
// 7. SECURE CODE VERIFICATION SYSTEM (Klaim Kode Pengaman)
// ============================================================
function markAsFound() {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const item = items.find(i => i.id === id);

    if (!item) return;

    const kodeInput = prompt('Masukkan kode verifikasi rahasia yang ditentukan oleh penemu untuk memverifikasi kepemilikan Anda:');
    if (kodeInput === null) return; 

    if (kodeInput.trim() !== item.kodeRahasia) {
        showToast('⚠ Kode salah!', '#e74c3c');
        return;
    }

    // Perbarui status ke dalam database localstorage
    item.status = 'ditemukan';
    saveItemsToStorage();

    showToast('✓ Barang ditandai ditemukan', '#10b981');
    setTimeout(() => { location.reload(); }, 1200);
}

// Global Toast Notifikasi Element Trigger
function showToast(msg = '✓ Berhasil!', bg = '#1a1a1a') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.background = bg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ============================================================
// 8. LIFECYCLE INITIALIZER BINDER
// ============================================================
if (document.getElementById('items-grid')) {
    renderItems(items, 'items-grid', 2);
}
if (document.getElementById('detail-deskripsi')) {
    loadDetailPage();
}