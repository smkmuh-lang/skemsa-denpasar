/**
 * SKeMSA Hotel PMS Simulator — Modul Pelatihan Lanjutan (Kelas X, XI, XII)
 * 1. F&B POS, Room Service & Laundry Billing ("Post to Room" -> Guest Folio)
 * 2. Housekeeping Room Inspection Checklist, Lost & Found, & Work Order Engineering
 * 3. Banquet / MICE (BEO Calculator & Cetak) + Simulasi UKK/LSP BNSP & Mock Job Interview English
 * Bekerja 100% Offline di PC Lab Hotel maupun Online di Netlify.
 */

(function () {
  const FNB_MENU = [
    { id: 'm1', nama: 'American Breakfast Buffet', kat: 'Breakfast', harga: 95000 },
    { id: 'm2', nama: 'Nasi Goreng Spesial SKeMSA', kat: 'Main Course', harga: 65000 },
    { id: 'm3', nama: 'Balinese Crispy Duck (Bebek Betutu)', kat: 'Main Course', harga: 125000 },
    { id: 'm4', nama: 'Club Sandwich & French Fries', kat: 'Snack', harga: 55000 },
    { id: 'm5', nama: 'Fresh Orange / Watermelon Juice', kat: 'Beverage', harga: 35000 },
    { id: 'm6', nama: 'Cappuccino / Balinese Coffee', kat: 'Beverage', harga: 38000 },
    { id: 'm7', nama: 'Minibar Package (Softdrink + Snack)', kat: 'Minibar', harga: 45000 }
  ];

  const LAUNDRY_ITEMS = [
    { id: 'l1', nama: 'Kemeja / Shirt (Wash & Iron)', harga: 25000 },
    { id: 'l2', nama: 'Celana Panjang / Trousers', harga: 30000 },
    { id: 'l3', nama: 'Gaun / Dress (Dry Clean)', harga: 55000 },
    { id: 'l4', nama: 'Jas / Blazer (Dry Clean)', harga: 65000 },
    { id: 'l5', nama: 'Kaos / T-Shirt (Wash & Fold)', harga: 18000 },
    { id: 'l6', nama: 'Setrika Saja / Pressing Only', harga: 15000 }
  ];

  const HK_CHECKLIST_ITEMS = [
    'Making Bed 3-Sheet rapi, kencang & simetris (sudut 45°)',
    'Kamar mandi, kloset, shower & wastafel bersih bebas kerak',
    'Cermin & kaca jendela bersih tanpa sidik jari',
    'Handuk lengkap (2 Bath Towel, 2 Hand Towel, 1 Bath Mat)',
    'Amenities lengkap (Sabun, Shampoo, Dental Kit, Tissue)',
    'Minibar & Complimentary Water (2 botol) terisi & dicek',
    'AC dingin, TV & Remote berfungsi normal',
    'Lantai disapu & dipel / karpet di-vacuum bersih',
    'Tempat sampah kosong & dilapisi plastik baru',
    'Aroma ruangan segar (bebas bau rokok / lembap)',
    'Gantungan baju, sandal hotel & tanda DND tersedia',
    'Tidak ada barang tertinggal milik tamu sebelumnya (Lost & Found check)'
  ];

  const MICE_PACKAGES = [
    { id: 'halfday', nama: 'Half-Day Meeting (1x Coffee Break + 1x Lunch)', hargaPax: 185000 },
    { id: 'fullday', nama: 'Full-Day Meeting (2x Coffee Break + 1x Lunch)', hargaPax: 275000 },
    { id: 'fullboard', nama: 'Full-Board Meeting (2x CB + Lunch + Dinner)', hargaPax: 395000 },
    { id: 'wedding', nama: 'Gala Dinner / Wedding Buffet Package', hargaPax: 450000 }
  ];

  const UKK_QUESTIONS = [
    {
      q: 'Kode status kamar "VD" pada Room Rack Front Office berarti...',
      opts: ['Vacant Clean (Kosong Bersih)', 'Vacant Dirty (Kosong Kotor — perlu dibersihkan HK)', 'Occupied Dirty (Terisi Kotor)', 'Out of Order (Rusak Berat)'],
      ans: 1,
      exp: 'VD = Vacant Dirty, yaitu kamar kosong setelah tamu Check-Out yang menunggu dibersihkan Room Attendant.'
    },
    {
      q: 'Tamu membayar tagihan Rp 1.000.000 belum termasuk Service 10% dan Pajak PB1 11% (plus-plus 21%). Total tagihan yang harus dibayar adalah...',
      opts: ['Rp 1.100.000', 'Rp 1.110.000', 'Rp 1.210.000', 'Rp 1.221.000'],
      ans: 2,
      exp: 'Perhitungan standar latihan hotel: Rp 1.000.000 + Service 10% (Rp 100.000) + PB1 11% (Rp 110.000) = Rp 1.210.000.'
    },
    {
      q: 'Saat kartu kredit/debit tamu ditolak mesin EDC (Declined) di depan meja resepsionis, sikap dan ucapan paling profesional adalah...',
      opts: [
        'Mengatakan keras-keras bahwa saldo tamu tidak cukup',
        'Meminta tamu segera pergi mencari ATM',
        'Meminta maaf dengan sopan dan menanyakan apakah ingin mencoba kartu lain atau split payment',
        'Langsung membatalkan reservasi tanpa bertanya'
      ],
      ans: 2,
      exp: 'Prinsip hospitality: jaga privasi dan martabat tamu, gunakan kalimat diplomatis seperti di Speaking Lab #4.'
    },
    {
      q: 'Dalam penanganan komplain tamu, singkatan metode L.E.A.R.N yang benar adalah...',
      opts: [
        'Listen, Empathize, Apologize, React, Notify',
        'Look, Explain, Argue, Reject, Note',
        'Listen, Escape, Ask, Report, Next',
        'Learn, Evaluate, Act, Repeat, Notify'
      ],
      ans: 0,
      exp: 'L.E.A.R.N = Listen (Dengarkan), Empathize (Empati), Apologize (Minta Maaf), React (Tindak Cepat), Notify (Laporkan/Follow-up).'
    },
    {
      q: 'Dokumen resmi yang berisi rincian jadwal acara, jumlah peserta, layout ruangan, dan menu untuk koordinasi antar-departemen Banquet disebut...',
      opts: ['Registration Card', 'Guest Folio', 'BEO (Banquet Event Order)', 'Errand Card'],
      ans: 2,
      exp: 'BEO (Banquet Event Order) adalah panduan operasional resmi event/meeting yang dibagikan ke Kitchen, Service, HK, dan FO.'
    },
    {
      q: 'Jika sebuah hotel memiliki 20 kamar tersedia dan malam ini terjual 15 kamar, maka Occupancy Rate (Tingkat Hunian) adalah...',
      opts: ['50%', '65%', '75%', '80%'],
      ans: 2,
      exp: 'Occupancy Rate = (Kamar Terjual / Total Kamar Tersedia) x 100% = (15 / 20) x 100% = 75%.'
    },
    {
      q: 'Ketika tamu memesan makanan lewat Room Service dan memilih "Post to Room", artinya...',
      opts: [
        'Tamu wajib membayar tunai langsung ke dapur',
        'Tagihan makan dimasukkan ke Guest Folio kamar untuk dibayar saat Check-Out',
        'Makanan gratis dari hotel',
        'Pesanan dibatalkan oleh Front Office'
      ],
      ans: 1,
      exp: 'Post to Room memindahkan tagihan F&B/Laundry ke rekening kamar (Guest Folio) di Front Office.'
    },
    {
      q: 'Barang milik tamu yang ditemukan tertinggal oleh Room Attendant di dalam kamar wajib dicatat pada sistem...',
      opts: ['Room Rack', 'Lost and Found Logbook', 'Night Audit Report', 'Captain Order'],
      ans: 1,
      exp: 'Setiap barang tertinggal harus dicatat lengkap (lokasi, tanggal, penemu) di Lost & Found Logbook Housekeeping.'
    },
    {
      q: 'Rumus KPI perhotelan untuk menghitung ADR (Average Daily Rate) adalah...',
      opts: [
        'Total Room Revenue dibagi Jumlah Kamar Terjual',
        'Total Room Revenue dibagi Total Seluruh Kamar Hotel',
        'Total Biaya Operasional dibagi Jumlah Tamu',
        'Total Extra Revenue dikurangi Pajak'
      ],
      ans: 0,
      exp: 'ADR = Room Revenue / Occupied Rooms (rata-rata harga kamar yang terjual). Sedangkan RevPAR = Room Revenue / Total Available Rooms.'
    },
    {
      q: 'Standar layanan Express Laundry di hotel umumnya mengenakan biaya tambahan (surcharge) sebesar...',
      opts: ['5%', '10%', '50% - 100%', 'Gratis'],
      ans: 2,
      exp: 'Layanan Express (selesai 3-4 jam) lazim dikenakan surcharge 50% (hingga 100% untuk same-hour urgent).'
    }
  ];

  const MOCK_INTERVIEW_QS = [
    {
      id: 'iv1',
      judul: '1. Tell me about yourself (Perkenalan Diri)',
      qEn: 'Good morning. Welcome to our hotel interview. Could you please tell me a little bit about yourself?',
      aEn: 'Good morning, thank you for this opportunity. My name is Putu, a Hospitality student from SMK Muhammadiyah Denpasar. I have hands-on training in Front Office PMS, Housekeeping, and Food and Beverage service, and I am passionate about delivering warm Balinese hospitality.',
      aId: 'Selamat pagi, terima kasih atas kesempatannya. Nama saya Putu, siswa Perhotelan SMK Muhammadiyah Denpasar. Saya berpengalaman praktik Front Office PMS, Housekeeping, dan F&B Service, serta bersemangat memberikan pelayanan ramah khas Bali.'
    },
    {
      id: 'iv2',
      judul: '2. Why do you want to work in a hotel?',
      qEn: 'Why did you choose the hospitality industry, and why do you want to join our hotel team?',
      aEn: 'I enjoy meeting guests from different cultures and making their stay memorable. Your hotel is well known for its high service standards, and I want to contribute my discipline, teamwork, and communication skills here.',
      aId: 'Saya senang bertemu tamu dari berbagai budaya dan membuat pengalaman menginap mereka berkesan. Hotel ini dikenal berstandar pelayanan tinggi, dan saya ingin berkontribusi dengan disiplin, kerja tim, dan komunikasi saya.'
    },
    {
      id: 'iv3',
      judul: '3. How do you handle an angry guest?',
      qEn: 'Imagine a guest comes to the front desk very upset because their room is not ready. How would you handle the situation?',
      aEn: 'I would stay calm, smile politely, and apply the LEARN method. I will listen carefully without interrupting, apologize sincerely, offer a welcome drink while coordinating urgently with Housekeeping, and follow up to ensure the guest is satisfied.',
      aId: 'Saya akan tetap tenang, tersenyum sopan, dan menerapkan metode LEARN: mendengarkan tanpa memotong, meminta maaf tulus, menawarkan welcome drink sambil berkoordinasi cepat dengan Housekeeping, lalu follow-up kepuasan tamu.'
    },
    {
      id: 'iv4',
      judul: '4. Readiness for Shift Work & Grooming',
      qEn: 'Hotel operations run twenty-four hours a day including weekends and public holidays. Are you ready for shifting schedules?',
      aEn: 'Yes, I fully understand that hospitality is a twenty-four-hour service industry. I am flexible and ready to work morning, afternoon, or night shifts while maintaining neat grooming and punctuality.',
      aId: 'Ya, saya memahami penuh bahwa perhotelan beroperasi 24 jam. Saya fleksibel dan siap bekerja shift pagi, siang, atau malam dengan tetap menjaga kerapian grooming dan ketepatan waktu.'
    },
    {
      id: 'iv5',
      judul: '5. Your Greatest Strength',
      qEn: 'What would you say is your greatest strength as a future hotelier?',
      aEn: 'My greatest strengths are attention to detail, fast learning with hotel software, and a positive attitude under pressure. I always double-check guest details to prevent mistakes.',
      aId: 'Kelebihan utama saya adalah teliti terhadap detail, cepat belajar sistem hotel, dan tetap positif di bawah tekanan. Saya selalu memeriksa ulang data tamu agar tidak terjadi kesalahan.'
    }
  ];

  // State lokal modul tambahan (disimpan di dalam pmsState.extra agar ikut tersimpan di localStorage)
  function ensureExtraState() {
    if (typeof pmsState === 'undefined') return { fnbOrders: [], laundryOrders: [], hkInspections: [], lostFound: [], workOrders: [], beoEvents: [] };
    if (!pmsState.extra) {
      pmsState.extra = {
        fnbOrders: [],
        laundryOrders: [],
        hkInspections: [],
        lostFound: [
          { id: 'LF-1', tanggal: todayISO(), kamar: '102', barang: 'Charger iPhone USB-C Putih', lokasi: 'Meja Nakas Kiri', penemu: 'Ni Luh Sari (HK)', status: 'Disimpan di HK' }
        ],
        workOrders: [
          { id: 'WO-1', tanggal: todayISO(), kamar: '206', kategori: 'AC / Pendingin', deskripsi: 'AC menetes air & kurang dingin', prioritas: 'Urgent', pelapor: 'Housekeeping', status: 'Diproses Engineering' }
        ],
        beoEvents: [
          { id: 'BEO-1', kode: 'BEO-2026-001', klien: 'Dinas Pendidikan Kota Denpasar', tanggal: addDays(todayISO(), 3), ruang: 'Aula Muhammadiyah Ballroom', paket: 'Full-Day Meeting (2x Coffee Break + 1x Lunch)', layout: 'Classroom', pax: 60, hargaPax: 275000, extraAv: 1500000, total: 21780000 }
        ]
      };
      savePms();
    }
    return pmsState.extra;
  }

  let fnbCart = [];
  let hkCheckedRoom = '';
  let hkChecklistState = new Array(HK_CHECKLIST_ITEMS.length).fill(false);
  let ukkAnswers = {};
  let ukkSubmitted = false;
  let ukkSecondsLeft = 600;
  let ukkTimerHandle = null;
  let activeInterviewId = 'iv1';

  // =========================================================================
  // MODUL 1: F&B POS, ROOM SERVICE & LAUNDRY BILLING ("POST TO ROOM")
  // =========================================================================
  window.renderFnbLaundryTab = function () {
    const ex = ensureExtraState();
    const inHouse = pmsState.reservations.filter(r => r.status === 'Checked-In');
    const cartSubtotal = fnbCart.reduce((a, c) => a + c.harga * c.qty, 0);
    const cartService = Math.round(cartSubtotal * 0.10);
    const cartTax = Math.round(cartSubtotal * 0.11);
    const cartTotal = cartSubtotal + cartService + cartTax;

    return `
      <div class="space-y-6 text-xs">
        <!-- BAGIAN A: POS RESTORAN & ROOM SERVICE -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <span class="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-extrabold">Kelas XI — F&amp;B Service &amp; Room Service</span>
                <h3 class="text-sm font-extrabold text-slate-900 mt-1">Simulator POS Restoran &amp; Room Service Hotel</h3>
              </div>
              <span class="text-[11px] font-bold text-slate-500">${FNB_MENU.length} Menu Standar</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${FNB_MENU.map(m => `
                <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
                  <div>
                    <div class="text-[10px] font-bold text-orange-600 uppercase">${m.kat}</div>
                    <div class="font-extrabold text-slate-900">${m.nama}</div>
                    <div class="font-mono-num font-bold text-teal-700 mt-0.5">${rupiah(m.harga)}</div>
                  </div>
                  <button onclick="HotelExtra.addFnbCart('${m.id}')" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-teal-700 text-white font-bold shrink-0">+ Order</button>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="lg:col-span-5 bg-white rounded-2xl border border-orange-200 p-5 shadow-2xs space-y-3.5">
            <h3 class="text-sm font-extrabold text-slate-900">Captain Order &amp; Post to Room</h3>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Tipe Layanan</label>
                <select id="fnbServiceType" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                  <option value="Room Service">Room Service (Antar Kamar)</option>
                  <option value="Restaurant Dine-In">Restaurant Dine-In</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Tagih ke Kamar (In-House)</label>
                <select id="fnbTargetRsv" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                  ${inHouse.length ? inHouse.map(r => `<option value="${r.id}">Kamar ${r.roomNo} — ${r.tamu}</option>`).join('') : '<option value="">Belum ada tamu Checked-In</option>'}
                  <option value="WALKIN">Tamu Walk-In (Bayar Tunai Langsung)</option>
                </select>
              </div>
            </div>

            <div class="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-44 overflow-y-auto">
              ${fnbCart.length === 0
                ? '<div class="p-4 text-center text-slate-400">Belum ada pesanan. Klik "+ Order" pada menu di kiri.</div>'
                : fnbCart.map((c, i) => `
                  <div class="p-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div class="font-bold text-slate-900">${c.nama}</div>
                      <div class="text-[10px] text-slate-500">${c.qty} × ${rupiah(c.harga)}</div>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono-num font-bold text-slate-900">${rupiah(c.qty * c.harga)}</span>
                      <button onclick="HotelExtra.removeFnbCart(${i})" class="text-rose-500 font-bold px-1">✕</button>
                    </div>
                  </div>
                `).join('')}
            </div>

            <div class="p-3 rounded-xl bg-slate-900 text-white space-y-1 text-[11px]">
              <div class="flex justify-between"><span>Subtotal Menu</span><span class="font-mono-num">${rupiah(cartSubtotal)}</span></div>
              <div class="flex justify-between text-slate-300"><span>Service 10% + PB1 11%</span><span class="font-mono-num">${rupiah(cartService + cartTax)}</span></div>
              <div class="flex justify-between text-sm font-black text-amber-300 pt-1 border-t border-white/15"><span>TOTAL TAGIHAN</span><span class="font-mono-num">${rupiah(cartTotal)}</span></div>
            </div>

            <div class="flex flex-wrap gap-2">
              <button onclick="HotelExtra.submitFnbOrder(true)" class="flex-1 px-3 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold">🏨 Post to Room / Bayar</button>
              <button onclick="HotelExtra.printCaptainOrder()" class="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold">🧾 Captain Order</button>
            </div>
          </div>
        </div>

        <!-- BAGIAN B: LAUNDRY & VALET SERVICE BILLING -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onsubmit="HotelExtra.submitLaundry(event)" class="lg:col-span-6 bg-white rounded-2xl border border-indigo-200 p-5 shadow-2xs space-y-3.5">
            <div>
              <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold">Kelas XI — Laundry &amp; Valet Service</span>
              <h3 class="text-sm font-extrabold text-slate-900 mt-1">Formulir Laundry List &amp; Valet Billing</h3>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Kamar Tamu In-House *</label>
                <select name="rsvId" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                  ${inHouse.length ? inHouse.map(r => `<option value="${r.id}">Kamar ${r.roomNo} — ${r.tamu}</option>`).join('') : '<option value="">Check-In tamu dulu di Front Office</option>'}
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Jenis Cucian *</label>
                <select name="itemId" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                  ${LAUNDRY_ITEMS.map(l => `<option value="${l.id}">${l.nama} (${rupiah(l.harga)})</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Jumlah Potong (Pcs)</label>
                <input type="number" name="qty" value="2" min="1" max="50" required class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num font-bold">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Kecepatan Layanan</label>
                <select name="speed" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                  <option value="Reguler">Reguler (Selesai Besok — Normal)</option>
                  <option value="Express">Express (Selesai 4 Jam — +50%)</option>
                </select>
              </div>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">🧺 Catat Laundry &amp; Post to Room Folio</button>
          </form>

          <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
            <h3 class="text-sm font-extrabold text-slate-900">Riwayat Transaksi F&amp;B &amp; Laundry Hari Ini</h3>
            <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-60 overflow-y-auto">
              ${[...ex.fnbOrders, ...ex.laundryOrders].length === 0
                ? '<div class="p-6 text-center text-slate-400">Belum ada postingan F&amp;B atau Laundry hari ini.</div>'
                : [...ex.fnbOrders, ...ex.laundryOrders].slice(0, 15).map(o => `
                  <div class="p-3 flex items-center justify-between gap-2">
                    <div>
                      <div class="font-bold text-slate-900">${o.label}</div>
                      <div class="text-[10px] text-slate-500">${o.tanggal} • ${o.target}</div>
                    </div>
                    <span class="font-mono-num font-extrabold text-teal-700 shrink-0">${rupiah(o.total)}</span>
                  </div>
                `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // =========================================================================
  // MODUL 2: HK INSPECTION CHECKLIST, LOST & FOUND, & WORK ORDER ENGINEERING
  // =========================================================================
  window.renderHkOpsTab = function () {
    const ex = ensureExtraState();
    const rooms = pmsState.rooms || [];
    if (!hkCheckedRoom && rooms.length) hkCheckedRoom = (rooms.find(r => r.status === 'VD') || rooms[0]).no;
    const doneCount = hkChecklistState.filter(Boolean).length;
    const score = Math.round((doneCount / HK_CHECKLIST_ITEMS.length) * 100);

    return `
      <div class="space-y-6 text-xs">
        <!-- BAGIAN A: ROOM INSPECTION CHECKLIST -->
        <div class="bg-white rounded-2xl border border-emerald-200 p-5 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold">Kelas XI — Housekeeping Supervisor Inspection</span>
              <h3 class="text-sm font-extrabold text-slate-900 mt-1">Checklist Inspeksi Kamar (12 Titik Standar Hotel Bintang 4)</h3>
            </div>
            <div class="flex items-center gap-2">
              <label class="font-bold text-slate-600">Pilih Kamar:</label>
              <select onchange="HotelExtra.selectHkRoom(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-bold">
                ${rooms.map(r => `<option value="${r.no}" ${r.no === hkCheckedRoom ? 'selected' : ''}>Kamar ${r.no} (${r.tipe} — ${r.status})</option>`).join('')}
              </select>
              <span class="px-3 py-1.5 rounded-xl font-mono-num font-black ${score >= 85 ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-800'}">Skor: ${score}%</span>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
            ${HK_CHECKLIST_ITEMS.map((item, idx) => `
              <label class="p-2.5 rounded-xl border cursor-pointer flex items-start gap-2.5 transition ${hkChecklistState[idx] ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-slate-50 border-slate-200 text-slate-700'}">
                <input type="checkbox" ${hkChecklistState[idx] ? 'checked' : ''} onchange="HotelExtra.toggleHkCheck(${idx})" class="mt-0.5 accent-emerald-600">
                <span class="font-semibold">${idx + 1}. ${item}</span>
              </label>
            `).join('')}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button onclick="HotelExtra.checkAllHk(true)" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold">Centang Semua</button>
            <button onclick="HotelExtra.finishHkInspection()" class="px-5 py-2.5 rounded-xl ${score >= 85 ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-slate-300 text-slate-600'} font-extrabold">
              ✅ Selesaikan Inspeksi &amp; Set Kamar ${hkCheckedRoom} Siap Jual (VC)
            </button>
          </div>
        </div>

        <!-- BAGIAN B & C: LOST & FOUND + WORK ORDER ENGINEERING -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <!-- Lost & Found -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3.5">
            <h3 class="text-sm font-extrabold text-slate-900">🧳 Logbook Lost &amp; Found (Barang Tertinggal)</h3>
            <form onsubmit="HotelExtra.addLostFound(event)" class="grid grid-cols-2 gap-2">
              <input name="kamar" required placeholder="No. Kamar (mis: 202)" class="px-3 py-2 rounded-xl border border-slate-300">
              <input name="barang" required placeholder="Nama Barang (mis: Jam Tangan)" class="px-3 py-2 rounded-xl border border-slate-300">
              <input name="lokasi" required placeholder="Lokasi Temu (mis: Kamar Mandi)" class="px-3 py-2 rounded-xl border border-slate-300">
              <input name="penemu" required placeholder="Nama Siswa / Room Attendant" class="px-3 py-2 rounded-xl border border-slate-300">
              <button type="submit" class="col-span-2 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">+ Catat Barang Lost &amp; Found</button>
            </form>
            <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-52 overflow-y-auto">
              ${ex.lostFound.map(lf => `
                <div class="p-3 flex items-center justify-between gap-2">
                  <div>
                    <div class="font-bold text-slate-900">Kamar ${lf.kamar}: ${lf.barang}</div>
                    <div class="text-[10px] text-slate-500">${lf.tanggal} • ${lf.lokasi} • Penemu: ${lf.penemu}</div>
                  </div>
                  <button onclick="HotelExtra.toggleLostFoundStatus('${lf.id}')" class="px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 ${lf.status === 'Sudah Diklaim Tamu' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${lf.status}</button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Work Order Engineering -->
          <div class="bg-white rounded-2xl border border-rose-200 p-5 shadow-2xs space-y-3.5">
            <h3 class="text-sm font-extrabold text-slate-900">🔧 Work Order Maintenance (FO/HK &rarr; Engineering)</h3>
            <form onsubmit="HotelExtra.addWorkOrder(event)" class="grid grid-cols-2 gap-2">
              <select name="kamar" required class="px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                ${rooms.map(r => `<option value="${r.no}">Kamar ${r.no} (${r.tipe})</option>`).join('')}
              </select>
              <select name="kategori" class="px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                <option value="AC / Pendingin">AC / Pendingin</option>
                <option value="Plumbing / Air">Plumbing / Air</option>
                <option value="Listrik / Lampu">Listrik / Lampu</option>
                <option value="Furniture / Kunci">Furniture / Kunci</option>
              </select>
              <input name="deskripsi" required placeholder="Detail kerusakan..." class="col-span-2 px-3 py-2 rounded-xl border border-slate-300">
              <label class="col-span-2 flex items-center gap-2 text-[11px] font-semibold text-rose-700">
                <input type="checkbox" name="setOoo" checked class="accent-rose-600"> Otomatis ubah status kamar menjadi OOO (Out of Order)
              </label>
              <button type="submit" class="col-span-2 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold">+ Kirim Work Order ke Engineering</button>
            </form>
            <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-52 overflow-y-auto">
              ${ex.workOrders.map(wo => `
                <div class="p-3 flex items-center justify-between gap-2">
                  <div>
                    <div class="font-bold text-slate-900">Kamar ${wo.kamar} — ${wo.kategori}</div>
                    <div class="text-[10px] text-slate-500">${wo.tanggal} • ${wo.deskripsi}</div>
                  </div>
                  ${wo.status === 'Selesai'
                    ? '<span class="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-bold">Selesai</span>'
                    : `<button onclick="HotelExtra.completeWorkOrder('${wo.id}')" class="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold shrink-0">Selesai &rarr; VC</button>`}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // =========================================================================
  // MODUL 3: BANQUET/MICE (BEO) + SIMULASI UKK/LSP BNSP + MOCK INTERVIEW
  // =========================================================================
  window.renderMiceUkkTab = function () {
    const ex = ensureExtraState();
    const iv = MOCK_INTERVIEW_QS.find(x => x.id === activeInterviewId) || MOCK_INTERVIEW_QS[0];
    const safeQ = iv.qEn.replace(/'/g, "\\'");
    const safeA = iv.aEn.replace(/'/g, "\\'");
    const ukkCorrect = UKK_QUESTIONS.filter((q, idx) => ukkAnswers[idx] === q.ans).length;
    const ukkScore = Math.round((ukkCorrect / UKK_QUESTIONS.length) * 100);
    const mm = String(Math.floor(ukkSecondsLeft / 60)).padStart(2, '0');
    const ss = String(ukkSecondsLeft % 60).padStart(2, '0');

    return `
      <div class="space-y-6 text-xs">
        <!-- BAGIAN A: BANQUET / MICE CALCULATOR & CETAK BEO -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onsubmit="HotelExtra.addBeoEvent(event)" class="lg:col-span-6 bg-white rounded-2xl border border-purple-200 p-5 shadow-2xs space-y-3">
            <div>
              <span class="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-extrabold">Kelas XII — Banquet &amp; MICE Management</span>
              <h3 class="text-sm font-extrabold text-slate-900 mt-1">Kalkulator Paket Meeting/Event &amp; Cetak BEO</h3>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div class="sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Klien / Instansi / Perusahaan *</label>
                <input name="klien" required placeholder="Contoh: Asosiasi Pariwisata Bali" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Tanggal Acara</label>
                <input type="date" name="tanggal" value="${addDays(todayISO(), 5)}" required class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Jumlah Peserta (Pax)</label>
                <input type="number" name="pax" value="50" min="10" required class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num font-bold">
              </div>
              <div class="sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Paket Banquet / MICE</label>
                <select name="paketId" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                  ${MICE_PACKAGES.map(p => `<option value="${p.id}">${p.nama} — ${rupiah(p.hargaPax)}/pax</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Ruangan &amp; Layout</label>
                <select name="layout" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                  <option value="Classroom">Classroom (Meja Belajar)</option>
                  <option value="Theater">Theater (Kursi Baris)</option>
                  <option value="U-Shape">U-Shape (Rapat Eksekutif)</option>
                  <option value="Round Table">Round Table (Gala/Wedding)</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Tambahan AV / LCD / Sound (Rp)</label>
                <input type="number" name="extraAv" value="1000000" step="100000" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num">
              </div>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-extrabold">🎪 Buat Penawaran &amp; Simpan BEO</button>
          </form>

          <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
            <h3 class="text-sm font-extrabold text-slate-900">Daftar Banquet Event Order (BEO) Siap Cetak</h3>
            <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-72 overflow-y-auto">
              ${ex.beoEvents.map(ev => `
                <div class="p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <div class="font-mono-num text-[10px] font-bold text-purple-700">${ev.kode} • ${ev.tanggal}</div>
                    <div class="font-extrabold text-slate-900">${ev.klien}</div>
                    <div class="text-[11px] text-slate-500">${ev.pax} Pax • Layout ${ev.layout} • <strong class="text-teal-700">${rupiah(ev.total)}</strong></div>
                  </div>
                  <button onclick="HotelExtra.printBeo('${ev.id}')" class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-700 text-white font-bold shrink-0">📄 Cetak BEO</button>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- BAGIAN B: MOCK JOB INTERVIEW BAHASA INGGRIS (TTS OFFLINE) -->
        <div class="bg-white rounded-2xl border border-indigo-200 p-5 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold">Kelas XII — Kesiapan Kerja &amp; PKL Hotel Internasional</span>
              <h3 class="text-sm font-extrabold text-slate-900 mt-1">🎙️ Simulasi Mock Job Interview Hotel (Suara HRD Bahasa Inggris Offline)</h3>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${MOCK_INTERVIEW_QS.map(item => `
              <button onclick="HotelExtra.selectInterview('${item.id}')" class="px-3 py-1.5 rounded-xl font-bold border ${item.id === iv.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200'}">${item.judul}</button>
            `).join('')}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
              <div class="text-[10px] uppercase tracking-wider text-amber-300 font-bold">Pertanyaan HRD Manager (English):</div>
              <p class="text-sm font-bold leading-relaxed">"${iv.qEn}"</p>
              <button onclick="speakText('${safeQ}')" class="mt-2 px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold">🔊 Putar Suara HRD</button>
            </div>
            <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-slate-800 space-y-2">
              <div class="text-[10px] uppercase tracking-wider text-emerald-700 font-bold">Contoh Jawaban Profesional Siswa (Model Answer):</div>
              <p class="font-bold leading-relaxed">"${iv.aEn}"</p>
              <p class="text-[11px] text-slate-600 italic">Arti: "${iv.aId}"</p>
              <button onclick="speakText('${safeA}')" class="mt-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold">🔊 Dengar Contoh Jawaban</button>
            </div>
          </div>
        </div>

        <!-- BAGIAN C: SIMULASI UJIAN UKK / LSP BNSP BER-TIMER -->
        <div class="bg-white rounded-2xl border border-teal-200 p-5 shadow-2xs space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-extrabold">Kelas XII — Uji Kompetensi Keahlian (UKK / LSP BNSP)</span>
              <h3 class="text-sm font-extrabold text-slate-900 mt-1">Simulasi Ujian Teori &amp; Studi Kasus Perhotelan (10 Soal)</h3>
            </div>
            <div class="flex items-center gap-2">
              <span id="ukkTimerBadge" class="px-3 py-1.5 rounded-xl bg-slate-900 text-amber-300 font-mono-num font-black">⏱️ ${mm}:${ss}</span>
              <button onclick="HotelExtra.startUkkTimer()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold">Mulai Timer</button>
              <button onclick="HotelExtra.resetUkk()" class="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 font-bold">Ulangi</button>
            </div>
          </div>

          ${ukkSubmitted ? `
            <div class="p-4 rounded-2xl border ${ukkScore >= 75 ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-900'} flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-sm font-black">${ukkScore >= 75 ? '🏆 KOMPETEN (LULUS SIMULASI UKK)' : '⚠️ BELUM KOMPETEN — PELAJARI PEMBAHASAN DI BAWAH'}</div>
                <div>Jawaban Benar: <strong>${ukkCorrect} dari ${UKK_QUESTIONS.length} soal</strong></div>
              </div>
              <div class="text-2xl font-mono-num font-black">${ukkScore} / 100</div>
            </div>
          ` : ''}

          <div class="space-y-3">
            ${UKK_QUESTIONS.map((q, idx) => `
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                <div class="font-extrabold text-slate-900">${idx + 1}. ${q.q}</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  ${q.opts.map((opt, oi) => {
                    const picked = ukkAnswers[idx] === oi;
                    let cls = 'bg-white border-slate-200 text-slate-700';
                    if (ukkSubmitted) {
                      if (oi === q.ans) cls = 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold';
                      else if (picked && oi !== q.ans) cls = 'bg-rose-100 border-rose-400 text-rose-900';
                    } else if (picked) {
                      cls = 'bg-teal-600 border-teal-600 text-white font-bold';
                    }
                    return `<button type="button" onclick="HotelExtra.pickUkkAnswer(${idx},${oi})" class="text-left px-3 py-2 rounded-lg border transition ${cls}">${String.fromCharCode(65 + oi)}. ${opt}</button>`;
                  }).join('')}
                </div>
                ${ukkSubmitted ? `<div class="text-[11px] text-teal-800 bg-teal-50 px-3 py-1.5 rounded-lg"><strong>Pembahasan:</strong> ${q.exp}</div>` : ''}
              </div>
            `).join('')}
          </div>

          ${!ukkSubmitted ? `<button onclick="HotelExtra.submitUkk()" class="w-full py-3 rounded-xl bg-slate-900 hover:bg-teal-700 text-white font-extrabold text-sm">✅ Kumpulkan &amp; Lihat Skor UKK</button>` : ''}
        </div>
      </div>
    `;
  };

  // =========================================================================
  // ACTIONS & PRINT HANDLERS
  // =========================================================================
  window.HotelExtra = {
    addFnbCart(id) {
      const m = FNB_MENU.find(x => x.id === id);
      if (!m) return;
      const ex = fnbCart.find(c => c.id === id);
      if (ex) ex.qty += 1;
      else fnbCart.push({ ...m, qty: 1 });
      renderPms();
    },
    removeFnbCart(idx) { fnbCart.splice(idx, 1); renderPms(); },
    submitFnbOrder() {
      if (!fnbCart.length) return toast('Tambahkan minimal 1 menu terlebih dahulu.', 'error');
      const ex = ensureExtraState();
      const targetId = document.getElementById('fnbTargetRsv')?.value || '';
      const svc = document.getElementById('fnbServiceType')?.value || 'Room Service';
      const sub = fnbCart.reduce((a, c) => a + c.harga * c.qty, 0);
      const total = sub + Math.round(sub * 0.10) + Math.round(sub * 0.11);
      const summary = fnbCart.map(c => `${c.qty}x ${c.nama}`).join(', ');

      if (targetId && targetId !== 'WALKIN') {
        const r = pmsState.reservations.find(x => x.id === targetId);
        if (!r) return toast('Pilih kamar tamu In-House yang valid.', 'error');
        if (!Array.isArray(r.charges)) r.charges = [];
        r.charges.push({ desc: `${svc}: ${summary}`, amount: sub });
        ex.fnbOrders.unshift({ id: 'FNB-' + Date.now(), tanggal: todayISO(), label: `${svc} (${summary})`, target: `Post to Room ${r.roomNo} (${r.tamu})`, total });
        toast(`Tagihan ${svc} berhasil diposting ke Guest Folio Kamar ${r.roomNo}!`, 'success');
      } else {
        pmsState.payments.unshift({ id: 'PAY-FNB-' + Date.now(), tanggal: todayISO(), kodeBooking: 'POS-WALKIN', tamu: 'Tamu Restoran Walk-In', metode: 'F&B POS Tunai', amount: total });
        ex.fnbOrders.unshift({ id: 'FNB-' + Date.now(), tanggal: todayISO(), label: `${svc} (${summary})`, target: 'Walk-In Tunai (Masuk Kas Back Office)', total });
        toast(`Transaksi Walk-In ${rupiah(total)} dicatat ke Kas Back Office!`, 'success');
      }
      fnbCart = [];
      savePms(); renderPms();
    },
    printCaptainOrder() {
      if (!fnbCart.length) return toast('Keranjang masih kosong.', 'error');
      const svc = document.getElementById('fnbServiceType')?.value || 'Room Service';
      const targetText = document.getElementById('fnbTargetRsv')?.selectedOptions?.[0]?.text || 'Walk-In';
      const area = document.getElementById('printArea');
      area.innerHTML = `
        <div style="font-family:monospace; max-width:340px; margin:0 auto; border:2px dashed #0f172a; padding:16px;">
          <div style="text-align:center; font-weight:900; font-size:14px;">CAPTAIN ORDER — KITCHEN</div>
          <div style="text-align:center; font-size:11px; margin-bottom:10px;">SKeMSA Training Hotel Denpasar</div>
          <div style="font-size:11px; border-top:1px dashed #334155; border-bottom:1px dashed #334155; padding:6px 0; margin-bottom:8px;">
            <div>Tgl: ${todayISO()} • Layanan: ${svc}</div>
            <div>Tujuan: ${targetText}</div>
          </div>
          ${fnbCart.map(c => `<div style="display:flex; justify-content:space-between; margin:4px 0;"><span>${c.qty}x ${c.nama}</span><span>${rupiah(c.qty * c.harga)}</span></div>`).join('')}
        </div>
      `;
      setTimeout(() => window.print(), 150);
    },
    submitLaundry(e) {
      e.preventDefault();
      const ex = ensureExtraState();
      const fd = new FormData(e.target);
      const rsvId = fd.get('rsvId');
      const r = pmsState.reservations.find(x => x.id === rsvId);
      if (!r) return toast('Belum ada tamu Checked-In. Lakukan Check-In dulu di Front Office.', 'error');
      const item = LAUNDRY_ITEMS.find(l => l.id === fd.get('itemId')) || LAUNDRY_ITEMS[0];
      const qty = Number(fd.get('qty')) || 1;
      const speed = fd.get('speed') || 'Reguler';
      const base = item.harga * qty;
      const finalAmt = speed === 'Express' ? Math.round(base * 1.5) : base;
      if (!Array.isArray(r.charges)) r.charges = [];
      r.charges.push({ desc: `Laundry ${speed}: ${qty}x ${item.nama}`, amount: finalAmt });
      ex.laundryOrders.unshift({ id: 'LND-' + Date.now(), tanggal: todayISO(), label: `Laundry ${speed}: ${qty}x ${item.nama}`, target: `Post to Room ${r.roomNo} (${r.tamu})`, total: finalAmt });
      savePms(); renderPms();
      toast(`Laundry ${rupiah(finalAmt)} masuk ke Guest Folio Kamar ${r.roomNo}!`, 'success');
    },
    selectHkRoom(no) { hkCheckedRoom = no; hkChecklistState = new Array(HK_CHECKLIST_ITEMS.length).fill(false); renderPms(); },
    toggleHkCheck(idx) { hkChecklistState[idx] = !hkChecklistState[idx]; renderPms(); },
    checkAllHk(val) { hkChecklistState = new Array(HK_CHECKLIST_ITEMS.length).fill(val); renderPms(); },
    finishHkInspection() {
      const score = Math.round((hkChecklistState.filter(Boolean).length / HK_CHECKLIST_ITEMS.length) * 100);
      if (score < 85) return toast('Skor inspeksi minimal 85% agar kamar layak jual (VC)!', 'error');
      const rm = pmsState.rooms.find(r => r.no === hkCheckedRoom);
      if (rm) rm.status = 'VC';
      ensureExtraState().hkInspections.unshift({ tanggal: todayISO(), kamar: hkCheckedRoom, score });
      hkChecklistState = new Array(HK_CHECKLIST_ITEMS.length).fill(false);
      savePms(); renderPms();
      toast(`Kamar ${hkCheckedRoom} lulus inspeksi (${score}%) & kini berstatus VC (Siap Jual)!`, 'success');
    },
    addLostFound(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      ensureExtraState().lostFound.unshift({
        id: 'LF-' + Date.now(), tanggal: todayISO(),
        kamar: String(fd.get('kamar') || '-').trim(),
        barang: String(fd.get('barang') || '-').trim(),
        lokasi: String(fd.get('lokasi') || '-').trim(),
        penemu: String(fd.get('penemu') || '-').trim(),
        status: 'Disimpan di HK'
      });
      savePms(); renderPms(); toast('Barang Lost & Found tercatat.', 'success');
    },
    toggleLostFoundStatus(id) {
      const lf = ensureExtraState().lostFound.find(x => x.id === id);
      if (!lf) return;
      lf.status = lf.status === 'Disimpan di HK' ? 'Sudah Diklaim Tamu' : 'Disimpan di HK';
      savePms(); renderPms();
    },
    addWorkOrder(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const kamar = String(fd.get('kamar') || '');
      ensureExtraState().workOrders.unshift({
        id: 'WO-' + Date.now(), tanggal: todayISO(), kamar,
        kategori: String(fd.get('kategori') || 'Umum'),
        deskripsi: String(fd.get('deskripsi') || '').trim(),
        status: 'Diproses Engineering'
      });
      if (fd.get('setOoo')) {
        const rm = pmsState.rooms.find(r => r.no === kamar);
        if (rm) rm.status = 'OOO';
      }
      savePms(); renderPms(); toast(`Work Order Kamar ${kamar} dikirim ke Engineering!`, 'success');
    },
    completeWorkOrder(id) {
      const wo = ensureExtraState().workOrders.find(x => x.id === id);
      if (!wo) return;
      wo.status = 'Selesai';
      const rm = pmsState.rooms.find(r => r.no === wo.kamar);
      if (rm && rm.status === 'OOO') rm.status = 'VC';
      savePms(); renderPms(); toast(`Perbaikan Kamar ${wo.kamar} selesai! Status kembali VC.`, 'success');
    },
    addBeoEvent(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pkg = MICE_PACKAGES.find(p => p.id === fd.get('paketId')) || MICE_PACKAGES[0];
      const pax = Number(fd.get('pax')) || 30;
      const extraAv = Number(fd.get('extraAv')) || 0;
      const sub = (pax * pkg.hargaPax) + extraAv;
      const total = Math.round(sub * 1.21);
      const ex = ensureExtraState();
      ex.beoEvents.unshift({
        id: 'BEO-' + Date.now(),
        kode: 'BEO-2026-' + String(ex.beoEvents.length + 1).padStart(3, '0'),
        klien: String(fd.get('klien') || '').trim(),
        tanggal: String(fd.get('tanggal') || todayISO()),
        ruang: 'Aula Muhammadiyah Ballroom',
        paket: pkg.nama,
        layout: String(fd.get('layout') || 'Classroom'),
        pax, hargaPax: pkg.hargaPax, extraAv, total
      });
      savePms(); renderPms(); toast('Banquet Event Order (BEO) berhasil dibuat!', 'success');
    },
    printBeo(id) {
      const ev = ensureExtraState().beoEvents.find(x => x.id === id);
      if (!ev) return;
      const area = document.getElementById('printArea');
      area.innerHTML = `
        <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif; color:#0f172a; font-size:12px; line-height:1.6;">
          <div style="border-bottom:3px solid #6d28d9; padding-bottom:10px; margin-bottom:16px; display:flex; justify-content:space-between;">
            <div>
              <div style="font-size:18px; font-weight:900; color:#6d28d9;">SKeMSA TRAINING HOTEL</div>
              <div style="font-size:11px; color:#475569;">Banquet &amp; MICE Department • SMK Muhammadiyah Denpasar</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:15px; font-weight:900;">BANQUET EVENT ORDER (BEO)</div>
              <div style="font-family:monospace; font-weight:bold;">${ev.kode}</div>
            </div>
          </div>
          <table style="width:100%; border-collapse:collapse; margin-bottom:16px;">
            <tr><td style="border:1px solid #cbd5e1; padding:8px; width:32%; font-weight:bold;">Nama Klien / Instansi</td><td style="border:1px solid #cbd5e1; padding:8px;"><strong>${ev.klien}</strong></td></tr>
            <tr><td style="border:1px solid #cbd5e1; padding:8px; font-weight:bold;">Tanggal Pelaksanaan</td><td style="border:1px solid #cbd5e1; padding:8px;">${ev.tanggal}</td></tr>
            <tr><td style="border:1px solid #cbd5e1; padding:8px; font-weight:bold;">Ruangan &amp; Setup Layout</td><td style="border:1px solid #cbd5e1; padding:8px;">${ev.ruang} — <strong>Layout ${ev.layout}</strong></td></tr>
            <tr><td style="border:1px solid #cbd5e1; padding:8px; font-weight:bold;">Paket &amp; Jumlah Peserta</td><td style="border:1px solid #cbd5e1; padding:8px;">${ev.paket} (${ev.pax} Pax × ${rupiah(ev.hargaPax)})</td></tr>
            <tr><td style="border:1px solid #cbd5e1; padding:8px; font-weight:bold;">Tambahan AV / Sound / LCD</td><td style="border:1px solid #cbd5e1; padding:8px;">${rupiah(ev.extraAv)}</td></tr>
            <tr style="background:#f5f3ff;"><td style="border:1px solid #cbd5e1; padding:8px; font-weight:900;">TOTAL ESTIMASI (Incl. Service 10% + PB1 11%)</td><td style="border:1px solid #cbd5e1; padding:8px; font-size:14px; font-weight:900; color:#6d28d9;">${rupiah(ev.total)}</td></tr>
          </table>
          <div style="font-size:11px; margin-bottom:24px;"><strong>Distribusi BEO:</strong> Front Office • Kitchen / Chef • F&amp;B Service • Housekeeping • Engineering • Accounting</div>
          <div style="display:flex; justify-content:space-between; text-align:center; margin-top:24px;">
            <div style="width:40%;"><div>Disetujui Klien,</div><div style="height:52px;"></div><div style="border-top:1px solid #334155; padding-top:4px;">${ev.klien}</div></div>
            <div style="width:40%;"><div>Banquet Manager,</div><div style="height:52px;"></div><div style="border-top:1px solid #334155; padding-top:4px;">SKeMSA Training Hotel</div></div>
          </div>
        </div>
      `;
      setTimeout(() => window.print(), 180);
    },
    selectInterview(id) { activeInterviewId = id; renderPms(); },
    pickUkkAnswer(qIdx, oIdx) { if (ukkSubmitted) return; ukkAnswers[qIdx] = oIdx; renderPms(); },
    startUkkTimer() {
      if (ukkTimerHandle) clearInterval(ukkTimerHandle);
      ukkTimerHandle = setInterval(() => {
        if (ukkSubmitted) { clearInterval(ukkTimerHandle); return; }
        ukkSecondsLeft = Math.max(0, ukkSecondsLeft - 1);
        const badge = document.getElementById('ukkTimerBadge');
        if (badge) badge.textContent = `⏱️ ${String(Math.floor(ukkSecondsLeft / 60)).padStart(2, '0')}:${String(ukkSecondsLeft % 60).padStart(2, '0')}`;
        if (ukkSecondsLeft === 0) { clearInterval(ukkTimerHandle); this.submitUkk(); }
      }, 1000);
      toast('Timer Ujian UKK 10 menit dimulai!');
    },
    submitUkk() { ukkSubmitted = true; if (ukkTimerHandle) clearInterval(ukkTimerHandle); renderPms(); },
    resetUkk() { ukkAnswers = {}; ukkSubmitted = false; ukkSecondsLeft = 600; if (ukkTimerHandle) clearInterval(ukkTimerHandle); renderPms(); }
  };
})();
