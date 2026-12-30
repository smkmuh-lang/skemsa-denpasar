/**
 * ============================================================================
 * SKeMSA LAB PERHOTELAN — PRO HOSPITALITY SIMULATORS MODULE
 * 1. Concierge, Bellboy Errand Card & Guest Complaint Handling (LAST Method)
 * 2. Fine Dining Table Setting Builder & 12-Step Sequence of Service
 * 3. Night Audit Pro (5-Step Opera SOP) & Revenue Management (ADR / RevPAR)
 * SMK Muhammadiyah Denpasar — Prodi Perhotelan
 * ============================================================================
 */
(function () {
  const PRO_KEY = 'skemsa_hotel_pro_sim_v1';

  const COMPLAINT_CASES = [
    {
      id: 'CMP-1',
      level: 'High Priority',
      title: 'AC Kamar Tidak Dingin Pukul 23.00 WITA (Tamu VIP)',
      guest: 'Mr. Hiroshi Tanaka — Room 204 (Deluxe)',
      scenario: 'Tamu menelepon Front Desk dengan nada kesal: "Excuse me! It is 11 PM, the air conditioner in room 204 is blowing warm air. I have an important business meeting tomorrow morning and cannot sleep!"',
      options: [
        {
          score: 100,
          label: 'Terapkan LAST: Dengarkan penuh empati, minta maaf tulus, segera kirim Engineering (5 menit) sekaligus tawarkan pindah kamar (room move) setara/upgrade + complimentary welcome amenity, lalu follow-up 15 menit kemudian.',
          feedback: 'Sempurna (100/100)! Sesuai standar hotel bintang 5: Listen, Apologize, Solve (cepat & proaktif dengan opsi room move), Thank & Follow-up.'
        },
        {
          score: 60,
          label: 'Minta maaf dan catat di logbook untuk diperbaiki besok pagi karena teknisi shift malam sedang istirahat.',
          feedback: 'Kurang tepat (60/100). Masalah AC di malam hari mengganggu kenyamanan tidur tamu dan harus ditangani segera (engineering on-duty atau room move).'
        },
        {
          score: 20,
          label: 'Menjelaskan bahwa suhu di Bali memang sedang panas dan menyarankan tamu membuka jendela.',
          feedback: 'Tidak profesional (20/100). Defensif dan menyalahkan cuaca melanggar etika hospitality.'
        }
      ]
    },
    {
      id: 'CMP-2',
      level: 'Billing Issue',
      title: 'Double Charge Kartu Kredit pada Reservasi OTA',
      guest: 'Ms. Sarah Jenkins — Room 301 (Suite)',
      scenario: 'Saat check-out, tamu menunjukkan notifikasi bank bahwa kartu kreditnya terpotong dua kali (sekali oleh OTA dan sekali pre-authorization EDC hotel).',
      options: [
        {
          score: 100,
          label: 'Minta maaf atas kekhawatirannya, cek folio & slip EDC bersama Duty Manager, jelaskan perbedaan Pre-Authorization (hold) vs Settlement secara tenang, cetak bukti Void/Release resmi, dan kirim email konfirmasi.',
          feedback: 'Sempurna (100/100)! Transparan, melibatkan Duty Manager, memberi bukti tertulis Void/Release, dan menjaga kepercayaan tamu.'
        },
        {
          score: 55,
          label: 'Menyuruh tamu menghubungi pihak bank atau OTA sendiri karena hotel tidak bisa mengurus kartu kredit.',
          feedback: 'Kurang tepat (55/100). Front Desk wajib memverifikasi transaksi di sisi hotel terlebih dahulu dan membantu memberi surat keterangan release.'
        },
        {
          score: 15,
          label: 'Langsung mengembalikan uang tunai dari laci kasir tanpa mengecek settlement EDC.',
          feedback: 'Berbahaya (15/100). Melanggar SOP Front Office Cashier dan dapat menyebabkan selisih kas (shortage) saat Night Audit.'
        }
      ]
    },
    {
      id: 'CMP-3',
      level: 'F&B Safety',
      title: 'Alergi Kacang pada Pesanan Room Service',
      guest: 'Mrs. Elena Rossi — Room 105 (Superior)',
      scenario: 'Tamu sudah menulis catatan "Severe Peanut Allergy" di profil reservasi, tetapi hidangan Gado-Gado/Sate yang diantar masih mengandung saus kacang.',
      options: [
        {
          score: 100,
          label: 'Segera tarik hidangan sebelum dikonsumsi, pastikan kondisi kesehatan tamu (siapkan klinik/P3K jika sudah terpapar), minta maaf tulus, koordinasi langsung Chef on Duty untuk hidangan pengganti bebas kontaminasi silang, dan beri complimentary + laporan insiden ke F&B Manager.',
          feedback: 'Sempurna (100/100)! Keselamatan tamu (Food Safety & Allergen Protocol) adalah prioritas nomor satu.'
        },
        {
          score: 40,
          label: 'Meminta tamu menyisihkan saus kacangnya sendiri karena dapur sedang sibuk.',
          feedback: 'Sangat berbahaya (40/100). Alergi kacang berat dapat memicu anafilaksis bahkan dari kontaminasi silang kecil.'
        },
        {
          score: 70,
          label: 'Mengganti piring baru tanpa memberi tahu Chef agar tidak dimarahi.',
          feedback: 'Kurang lengkap (70/100). Wajib eskalasi ke Chef & F&B Manager agar tidak terjadi kontaminasi silang di dapur dan menjadi evaluasi SOP.'
        }
      ]
    },
    {
      id: 'CMP-4',
      level: 'Concierge',
      title: 'Koper Tamu Grup Tertukar di Lobby',
      guest: 'Tour Leader — Group Bali Incentive (15 Pax)',
      scenario: 'Salah satu peserta grup melaporkan kopernya belum sampai di kamar 202, padahal sudah 30 menit setelah check-in.',
      options: [
        {
          score: 100,
          label: 'Minta maaf, cek nomor Luggage Tag pada Errand Card Bellboy, lacak kamar tujuan yang salah antar, antar segera koper yang benar dengan pengawalan Bell Captain, dan konfirmasi penerimaan dengan tanda tangan tamu.',
          feedback: 'Sempurna (100/100)! Sistem Errand Card & Luggage Tag adalah kunci akuntabilitas Concierge/Bellboy.'
        },
        {
          score: 45,
          label: 'Menyuruh tamu turun sendiri ke lobby untuk mencari kopernya di luggage room.',
          feedback: 'Tidak sesuai standar (45/100). Bellboy bertanggung jawab penuh mengantarkan bagasi hingga ke dalam kamar tamu.'
        }
      ]
    }
  ];

  // Interactive Table Setting Slots (Fine Dining / American Standard)
  const TABLE_ITEMS = [
    { id: 'show_plate', name: 'Show Plate / Dinner Plate', zone: 'center', desc: 'Tengah (2 cm dari tepi meja)' },
    { id: 'napkin', name: 'Guest Napkin (Folded)', zone: 'center', desc: 'Di atas Show Plate atau kiri garpu' },
    { id: 'dinner_fork', name: 'Dinner Fork', zone: 'left', desc: 'Sebelah KIRI piring (posisi dalam)' },
    { id: 'salad_fork', name: 'Salad / Appetizer Fork', zone: 'left', desc: 'Sebelah KIRI luar (dipakai duluan)' },
    { id: 'dinner_knife', name: 'Dinner Knife', zone: 'right', desc: 'Sebelah KANAN piring (mata pisau menghadap ke dalam)' },
    { id: 'soup_spoon', name: 'Soup Spoon', zone: 'right', desc: 'Sebelah KANAN luar (paling luar kanan)' },
    { id: 'bnb_plate', name: 'B&B Plate + Butter Spreader', zone: 'top-left', desc: 'Kiri ATAS di atas ujung garpu' },
    { id: 'dessert_cutlery', name: 'Dessert Spoon & Fork', zone: 'top-center', desc: 'Tengah ATAS di atas Show Plate' },
    { id: 'water_goblet', name: 'Water Goblet & Wine Glass', zone: 'top-right', desc: 'Kanan ATAS di atas ujung pisau' }
  ];

  const SEQUENCE_STEPS = [
    { step: 1, title: 'Greeting & Welcoming Guest', detail: 'Sambut tamu dengan senyum (3S), kontak mata, salam sesuai waktu, tanyakan reservasi & jumlah pax.' },
    { step: 2, title: 'Escorting & Seating', detail: 'Antar ke meja, tarik kursi (utamakan tamu wanita/lansia), persilakan duduk dengan sopan.' },
    { step: 3, title: 'Unfolding Guest Napkin', detail: 'Buka lipatan napkin dari sisi kanan tamu dan letakkan rapi di pangkuan tamu.' },
    { step: 4, title: 'Pouring Ice Water', detail: 'Tuang air es dari sisi KANAN tamu (isi 3/4 gelas, jangan menyentuh bibir gelas).' },
    { step: 5, title: 'Presenting Menu & Suggestive Selling', detail: 'Berikan menu terbuka dari sisi KANAN (utamakan wanita/VIP), tawarkan signature dish.' },
    { step: 6, title: 'Taking Order & Repeating Order', detail: 'Catat pesanan di Captain Order (seat number), ulangi pesanan untuk konfirmasi akurasi.' },
    { step: 7, title: 'Adjusting Cutlery (Mise en Place)', detail: 'Sesuaikan pisau/garpu sesuai hidangan yang dipesan tamu sebelum makanan keluar.' },
    { step: 8, title: 'Serving Bread, Appetizer, Soup & Main Course', detail: 'Sajikan makanan dari sisi KANAN (American Service), pastikan presentasi & suhu tepat.' },
    { step: 9, title: 'Clear-Up & Crumbing Down', detail: 'Angkat piring kotor dari kanan setelah semua tamu selesai, bersihkan remah roti dengan crumbing knife.' },
    { step: 10, title: 'Serving Dessert, Coffee / Tea', detail: 'Turunkan dessert cutlery, sajikan dessert serta kopi/teh dengan gula & creamer.' },
    { step: 11, title: 'Presenting the Bill', detail: 'Berikan bill dalam bill folder tertutup kepada host dari sisi kanan setelah diminta.' },
    { step: 12, title: 'Bidding Farewell & Resetting Table', detail: 'Ucapkan terima kasih, cek barang tertinggal, tarik kursi, lalu segera reset meja.' }
  ];

  let proState = {
    errands: [
      { id: 'ERR-101', tagNo: 'TAG-2026-01', tamu: 'Mr. Budi Santoso', roomNo: '101', tipe: 'Check-In Escort', koper: 2, bellboy: 'Siswa Praktik 1', status: 'Delivered', waktu: '14:15', catatan: '2 Koper besar + 1 tas laptop' },
      { id: 'ERR-102', tagNo: 'TAG-2026-02', tamu: 'Ms. Claire Dupont', roomNo: '202', tipe: 'Luggage Storage', koper: 3, bellboy: 'Siswa Praktik 2', status: 'Stored', waktu: '10:30', catatan: 'Early arrival — titip di Bell Desk' }
    ],
    requests: [
      { id: 'REQ-1', roomNo: '101', jenis: 'Wake-Up Call', detail: 'Bangunkan pukul 05:30 WITA (Flight ke Jakarta)', prioritas: 'Urgent', status: 'Pending', created: '21:00' },
      { id: 'REQ-2', roomNo: '202', jenis: 'Extra Amenities', detail: 'Tambahan 2 bantal & 1 sajadah', prioritas: 'Normal', status: 'In Progress', created: '19:40' }
    ],
    complaintAnswers: {},
    tablePlaced: {}, // { itemId: selectedZone }
    tableChecked: false,
    sequenceDone: {},
    auditSteps: { s1: false, s2: false, s3: false, s4: false, s5: false },
    auditBusinessDate: new Date().toISOString().slice(0, 10),
    auditLog: [],
    yieldCalc: { season: 'high', baseRate: 750000, otaComm: 18, occTarget: 82 }
  };

  function loadProState() {
    try {
      const raw = localStorage.getItem(PRO_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        proState = Object.assign({}, proState, parsed);
      }
    } catch (_) {}
  }

  function saveProState() {
    try { localStorage.setItem(PRO_KEY, JSON.stringify(proState)); } catch (_) {}
  }

  loadProState();

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtRp(n) {
    return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  }

  // =========================================================================
  // 1. TAB CONCIERGE, BELLBOY & COMPLAINT HANDLING (LAST METHOD)
  // =========================================================================
  window.renderConciergeTab = function () {
    const casesAnswered = Object.keys(proState.complaintAnswers).length;
    const totalScore = Object.values(proState.complaintAnswers).reduce((a, b) => a + (Number(b.score) || 0), 0);
    const avgScore = casesAnswered ? Math.round(totalScore / casesAnswered) : 0;

    return `
      <div class="space-y-5">
        <div class="rounded-2xl bg-gradient-to-r from-teal-900 via-emerald-900 to-slate-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 text-[10px] font-bold uppercase">Pro Simulator 1 &bull; Uniformed Service</span>
            <h2 class="text-lg font-black mt-1">Concierge, Bellboy Errand Card &amp; Guest Complaint (LAST)</h2>
            <p class="text-xs text-slate-300 mt-0.5">Simulasi penanganan bagasi tamu, wake-up call/request dispatch, dan studi kasus komplain hotel bintang 5.</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <div class="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-center">
              <div class="text-[10px] text-slate-300">Skor LAST</div>
              <div class="text-lg font-black text-amber-300">${avgScore}/100</div>
            </div>
            <div class="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-center">
              <div class="text-[10px] text-slate-300">Errand Aktif</div>
              <div class="text-lg font-black text-emerald-300">${proState.errands.length}</div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- BELLBOY ERRAND CARD & LUGGAGE TAG -->
          <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold text-slate-900">🧳 Bellboy Errand Card &amp; Luggage Tag</h3>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">SOP Bell Desk</span>
            </div>

            <form onsubmit="HotelProSim.addErrand(event)" class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
              <input id="proErrTamu" required placeholder="Nama Tamu *" class="px-3 py-2 rounded-lg border border-slate-300 bg-white">
              <input id="proErrRoom" required placeholder="No. Kamar (cth: 204)" class="px-3 py-2 rounded-lg border border-slate-300 bg-white">
              <select id="proErrTipe" class="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="Check-In Escort">Check-In Escort</option>
                <option value="Check-Out Luggage">Check-Out Luggage</option>
                <option value="Luggage Storage">Luggage Storage (Titip)</option>
                <option value="Room Move">Room Move (Pindah Kamar)</option>
              </select>
              <input id="proErrKoper" type="number" min="1" value="2" placeholder="Jml Koper" class="px-3 py-2 rounded-lg border border-slate-300 bg-white">
              <input id="proErrBellboy" placeholder="Nama Bellboy (Siswa)" class="px-3 py-2 rounded-lg border border-slate-300 bg-white">
              <button type="submit" class="px-3 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold cursor-pointer">+ Buat Errand Card</button>
              <input id="proErrCat" placeholder="Catatan barang (cth: 1 koper merah, 1 stroller, fragile)" class="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-300 bg-white">
            </form>

            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-[10px] uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th class="p-2.5">Tag &amp; Waktu</th>
                    <th class="p-2.5">Tamu / Kamar</th>
                    <th class="p-2.5">Layanan &amp; Koper</th>
                    <th class="p-2.5">Status</th>
                    <th class="p-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${proState.errands.map(e => `
                    <tr>
                      <td class="p-2.5 font-mono-num font-bold text-teal-700">${esc(e.tagNo)}<div class="text-[10px] text-slate-400">${esc(e.waktu)} WITA</div></td>
                      <td class="p-2.5"><div class="font-bold text-slate-900">${esc(e.tamu)}</div><div class="text-[10px] text-slate-500">Room ${esc(e.roomNo)} &bull; ${esc(e.bellboy)}</div></td>
                      <td class="p-2.5"><div class="font-semibold">${esc(e.tipe)} (${e.koper} pcs)</div><div class="text-[10px] text-slate-500">${esc(e.catatan || '-')}</div></td>
                      <td class="p-2.5">
                        <select onchange="HotelProSim.updateErrandStatus('${e.id}', this.value)" class="px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-bold bg-white">
                          ${['Stored', 'In Transit', 'Delivered', 'Claimed'].map(st => `<option value="${st}" ${e.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                        </select>
                      </td>
                      <td class="p-2.5 text-right whitespace-nowrap">
                        <button onclick="HotelProSim.printLuggageTag('${e.id}')" class="px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold hover:bg-slate-800 cursor-pointer">🖨️ Tag</button>
                        <button onclick="HotelProSim.deleteErrand('${e.id}')" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-bold hover:bg-rose-100 cursor-pointer">Hapus</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- WAKE-UP CALL & GUEST REQUEST DISPATCH -->
          <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold text-slate-900">⏰ Wake-Up Call &amp; Guest Request</h3>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">SLA 15 Menit</span>
            </div>

            <form onsubmit="HotelProSim.addRequest(event)" class="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <input id="proReqRoom" required placeholder="No. Kamar" class="px-2.5 py-2 rounded-lg border border-slate-300 bg-white">
              <select id="proReqJenis" class="px-2.5 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="Wake-Up Call">Wake-Up Call</option>
                <option value="Extra Amenities">Extra Bed / Pillow / Towel</option>
                <option value="Airport Transfer">Airport Transfer / Taxi</option>
                <option value="Maintenance">Engineering / AC / TV</option>
                <option value="Doctor / Medical">Medical Assistance</option>
              </select>
              <input id="proReqDetail" required placeholder="Detail permintaan & jam..." class="col-span-2 px-2.5 py-2 rounded-lg border border-slate-300 bg-white">
              <select id="proReqPrio" class="px-2.5 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="Normal">Prioritas: Normal</option>
                <option value="Urgent">Prioritas: Urgent / VIP</option>
              </select>
              <button type="submit" class="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer">+ Catat Request</button>
            </form>

            <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
              ${proState.requests.map(rq => `
                <div class="p-3 rounded-xl border ${rq.status === 'Completed' ? 'bg-emerald-50/40 border-emerald-200' : 'bg-white border-slate-200'} flex items-start justify-between gap-2 text-xs">
                  <div>
                    <div class="flex items-center gap-1.5">
                      <span class="font-mono-num font-extrabold text-slate-900">Room ${esc(rq.roomNo)}</span>
                      <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${rq.prioritas === 'Urgent' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}">${esc(rq.jenis)}</span>
                    </div>
                    <div class="text-[11px] text-slate-600 mt-1">${esc(rq.detail)}</div>
                  </div>
                  <button onclick="HotelProSim.cycleRequestStatus('${rq.id}')" class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold shrink-0 cursor-pointer ${rq.status === 'Completed' ? 'bg-emerald-600 text-white' : rq.status === 'In Progress' ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-800'}">
                    ${esc(rq.status)}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- SIMULATOR GUEST COMPLAINT HANDLING (LAST METHOD) -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-extrabold text-slate-900">🎭 Simulasi Penanganan Komplain Tamu (Metode LAST: Listen, Apologize, Solve, Thank)</h3>
              <p class="text-xs text-slate-500">Pilih tindakan paling profesional untuk setiap skenario nyata hotel bintang 5 di Bali.</p>
            </div>
            <button onclick="HotelProSim.resetComplaints()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">↺ Ulangi Skenario</button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${COMPLAINT_CASES.map(c => {
              const ans = proState.complaintAnswers[c.id];
              return `
                <div class="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/40">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">${esc(c.level)}</span>
                    <span class="text-[11px] font-bold text-slate-500">${esc(c.guest)}</span>
                  </div>
                  <div class="font-extrabold text-sm text-slate-900">${esc(c.title)}</div>
                  <p class="text-xs italic text-slate-700 bg-white p-3 rounded-xl border border-slate-200">"${esc(c.scenario)}"</p>
                  <div class="space-y-2">
                    ${c.options.map((opt, idx) => {
                      const picked = ans && ans.idx === idx;
                      return `
                        <button onclick="HotelProSim.answerComplaint('${c.id}', ${idx})" class="w-full text-left p-3 rounded-xl border text-xs transition cursor-pointer ${picked ? (opt.score >= 90 ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold' : 'bg-amber-50 border-amber-500 text-amber-900 font-bold') : 'bg-white border-slate-200 hover:border-teal-400 text-slate-700'}">
                          ${esc(opt.label)}
                        </button>
                      `;
                    }).join('')}
                  </div>
                  ${ans ? `
                    <div class="p-3 rounded-xl text-xs font-semibold ${ans.score >= 90 ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-rose-50 text-rose-900 border border-rose-200'}">
                      <strong>Evaluasi (${ans.score}/100):</strong> ${esc(ans.feedback)}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  };

  // =========================================================================
  // 2. TAB FINE DINING TABLE SETUP & 12-STEP SEQUENCE OF SERVICE
  // =========================================================================
  window.renderFnbServiceTab = function () {
    const correctCount = TABLE_ITEMS.filter(it => proState.tablePlaced[it.id] === it.zone).length;
    const tableScore = Math.round((correctCount / TABLE_ITEMS.length) * 100);
    const seqDoneCount = Object.values(proState.sequenceDone).filter(Boolean).length;

    const zones = [
      { key: 'top-left', label: 'Kiri Atas (B&B Area)' },
      { key: 'top-center', label: 'Tengah Atas (Dessert Area)' },
      { key: 'top-right', label: 'Kanan Atas (Glassware Area)' },
      { key: 'left', label: 'Sisi Kiri Piring' },
      { key: 'center', label: 'Tengah (Cover Center)' },
      { key: 'right', label: 'Sisi Kanan Piring' }
    ];

    return `
      <div class="space-y-5">
        <div class="rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 text-[10px] font-bold uppercase">Pro Simulator 2 &bull; F&amp;B Service Standards</span>
            <h2 class="text-lg font-black mt-1">Fine Dining Table Setting Builder &amp; Sequence of Service</h2>
            <p class="text-xs text-slate-300 mt-0.5">Latihan penataan meja makan standar internasional (American/Continental) dan 12 langkah urutan pelayanan restoran.</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <div class="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-center">
              <div class="text-[10px] text-slate-300">Akurasi Table Setup</div>
              <div class="text-lg font-black text-amber-300">${proState.tableChecked ? tableScore + '%' : '--'}</div>
            </div>
            <div class="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-center">
              <div class="text-[10px] text-slate-300">Sequence Praktik</div>
              <div class="text-lg font-black text-emerald-300">${seqDoneCount}/${SEQUENCE_STEPS.length}</div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- INTERACTIVE TABLE SETTING -->
          <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-extrabold text-slate-900">🍽️ Simulator Penataan Meja (Table Cover Builder)</h3>
              <div class="flex gap-2">
                <button onclick="HotelProSim.checkTableSetup()" class="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer">✓ Evaluasi Penataan</button>
                <button onclick="HotelProSim.autoFillTableSetup()" class="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer">💡 Lihat Kunci Standar</button>
                <button onclick="HotelProSim.resetTableSetup()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">Reset</button>
              </div>
            </div>

            <!-- Visual Table Diagram -->
            <div class="rounded-2xl bg-amber-50/60 border-2 border-dashed border-amber-300 p-4">
              <div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 text-center mb-3">Denah Meja Tamu (Posisi Tamu Duduk di Bawah)</div>
              <div class="grid grid-cols-3 gap-2.5">
                ${zones.map(z => {
                  const placedHere = TABLE_ITEMS.filter(it => proState.tablePlaced[it.id] === z.key);
                  return `
                    <div class="min-h-[82px] rounded-xl bg-white border border-amber-200 p-2.5 flex flex-col justify-between">
                      <div class="text-[10px] font-bold text-slate-400 uppercase">${z.label}</div>
                      <div class="flex flex-wrap gap-1 mt-1.5">
                        ${placedHere.length ? placedHere.map(it => {
                          const ok = it.zone === z.key;
                          const badgeCls = !proState.tableChecked
                            ? 'bg-teal-50 text-teal-800 border-teal-200'
                            : (ok ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-rose-100 text-rose-800 border-rose-300');
                          return `<span class="px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${badgeCls}">${proState.tableChecked ? (ok ? '✓ ' : '✗ ') : ''}${esc(it.name)}</span>`;
                        }).join('') : '<span class="text-[10px] italic text-slate-300">Kosong</span>'}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="mt-3 text-center text-[11px] font-bold text-amber-900">⬆️ Posisi Kursi Tamu (Guest Seat) ⬆️</div>
            </div>

            <!-- Item Selector -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              ${TABLE_ITEMS.map(it => {
                const chosen = proState.tablePlaced[it.id] || '';
                const isOk = proState.tableChecked && chosen === it.zone;
                const isBad = proState.tableChecked && chosen !== it.zone;
                return `
                  <div class="p-2.5 rounded-xl border ${isOk ? 'border-emerald-300 bg-emerald-50/40' : isBad ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200 bg-slate-50/50'} flex flex-col gap-1.5">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold text-slate-800">${esc(it.name)}</span>
                      ${isOk ? '<span class="text-[10px] font-extrabold text-emerald-700">Benar</span>' : ''}
                    </div>
                    <select onchange="HotelProSim.placeTableItem('${it.id}', this.value)" class="px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px]">
                      <option value="">-- Pilih Posisi di Meja --</option>
                      ${zones.map(z => `<option value="${z.key}" ${chosen === z.key ? 'selected' : ''}>${z.label}</option>`).join('')}
                    </select>
                    ${isBad ? `<div class="text-[10px] text-rose-700 font-semibold">Standar: ${esc(it.desc)}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- 12-STEP SEQUENCE OF SERVICE -->
          <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold text-slate-900">📋 12-Step Sequence of Service</h3>
              <button onclick="HotelProSim.resetSequence()" class="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer">Reset Checklist</button>
            </div>
            <p class="text-xs text-slate-500">Centang setiap tahapan saat siswa melakukan praktik roleplay pramusaji (Waiter/Waitress) di kelas.</p>
            <div class="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              ${SEQUENCE_STEPS.map(s => {
                const done = !!proState.sequenceDone[s.step];
                return `
                  <label class="flex items-start gap-2.5 p-2.5 rounded-xl border ${done ? 'bg-emerald-50/70 border-emerald-300' : 'bg-slate-50/50 border-slate-200 hover:border-teal-300'} cursor-pointer transition">
                    <input type="checkbox" ${done ? 'checked' : ''} onchange="HotelProSim.toggleSequence(${s.step})" class="mt-0.5 rounded text-teal-600">
                    <div class="text-xs">
                      <div class="font-extrabold text-slate-900">${s.step}. ${esc(s.title)}</div>
                      <div class="text-[11px] text-slate-600 mt-0.5">${esc(s.detail)}</div>
                    </div>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // =========================================================================
  // 3. TAB NIGHT AUDIT PRO & REVENUE MANAGEMENT (ADR / REVPAR / YIELD)
  // =========================================================================
  window.renderNightAuditTab = function () {
    const rooms = (typeof pmsState !== 'undefined' && Array.isArray(pmsState.rooms)) ? pmsState.rooms : [];
    const rsvs = (typeof pmsState !== 'undefined' && Array.isArray(pmsState.reservations)) ? pmsState.reservations : [];
    const totalRooms = rooms.length || 12;
    const oooRooms = rooms.filter(r => r.status === 'OOO').length;
    const availRooms = Math.max(1, totalRooms - oooRooms);
    const occRooms = rooms.filter(r => r.status === 'OCC').length;
    const occPct = ((occRooms / availRooms) * 100).toFixed(1);

    let roomRevenue = 0;
    let extraRevenue = 0;
    let totalCollected = 0;
    let outstandingBalance = 0;
    rsvs.forEach(r => {
      if (r.status === 'Cancelled') return;
      const f = typeof calcFolio === 'function' ? calcFolio(r) : { roomTotal: 0, extraTotal: 0, paid: 0, balance: 0 };
      if (r.status === 'Checked-In' || r.status === 'Checked-Out') {
        roomRevenue += f.roomTotal;
        extraRevenue += f.extraTotal;
        totalCollected += f.paid;
        outstandingBalance += f.balance;
      }
    });

    const adr = occRooms > 0 ? Math.round(roomRevenue / occRooms) : 0;
    const revpar = Math.round(roomRevenue / availRooms);

    const steps = [
      { key: 's1', title: '1. Verifikasi Arrivals, No-Show & Room Discrepancy', desc: 'Cocokkan status kamar Front Office vs Housekeeping (pastikan tidak ada Sleep-Out / Skipper).' },
      { key: 's2', title: '2. Posting Room Charge, Service (10%) & PB1 (11%)', desc: 'Pastikan seluruh tamu In-House sudah ter-posting tarif kamar malam ini beserta pajak & service.' },
      { key: 's3', title: '3. Rekonsiliasi Kasir (Cash, EDC Kartu, QRIS & OTA)', desc: 'Cocokkan total batch EDC & uang tunai laci FO Cashier dengan laporan pembayaran PMS.' },
      { key: 's4', title: '4. Audit High-Balance Folio & Credit Limit', desc: `Cek tamu dengan saldo belum terbayar (Total Outstanding saat ini: ${fmtRp(outstandingBalance)}).` },
      { key: 's5', title: '5. Generate Flash Report & Roll Business Date', desc: 'Terbitkan Manager Daily Flash Report dan tutup tanggal transaksi harian.' }
    ];
    const doneSteps = steps.filter(s => proState.auditSteps[s.key]).length;

    // Yield / Dynamic Pricing calculation
    const yc = proState.yieldCalc || { season: 'high', baseRate: 750000, otaComm: 18, occTarget: 82 };
    const seasonMult = yc.season === 'peak' ? 1.35 : yc.season === 'high' ? 1.15 : 0.85;
    const barRate = Math.round(yc.baseRate * seasonMult);
    const otaNet = Math.round(barRate * (1 - yc.otaComm / 100));
    const estOccRooms = Math.round((availRooms * yc.occTarget) / 100);
    const estDailyRev = estOccRooms * barRate;
    const estRevPar = Math.round(estDailyRev / availRooms);

    return `
      <div class="space-y-5">
        <div class="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 text-[10px] font-bold uppercase">Pro Simulator 3 &bull; Opera PMS Night Audit</span>
            <h2 class="text-lg font-black mt-1">Night Audit Pro &amp; Revenue Management (ADR / RevPAR)</h2>
            <p class="text-xs text-slate-300 mt-0.5">Business Date: <strong class="text-amber-300 font-mono-num">${esc(proState.auditBusinessDate)}</strong> &bull; Dihitung langsung dari data live Room Rack &amp; Folio.</p>
          </div>
          <button onclick="HotelProSim.printFlashReport()" class="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0">
            🖨️ Cetak Manager Flash Report (A4)
          </button>
        </div>

        <!-- KPI HOTEL INDUSTRI -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4">
            <div class="text-[10px] font-bold uppercase text-slate-400">Occupancy Rate</div>
            <div class="text-2xl font-black text-teal-700 mt-1 font-mono-num">${occPct}%</div>
            <div class="text-[11px] text-slate-500 mt-1">${occRooms} OCC / ${availRooms} Avail (${oooRooms} OOO)</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4">
            <div class="text-[10px] font-bold uppercase text-slate-400">ADR (Average Daily Rate)</div>
            <div class="text-2xl font-black text-indigo-700 mt-1 font-mono-num">${fmtRp(adr)}</div>
            <div class="text-[11px] text-slate-500 mt-1">Room Revenue &divide; Rooms Sold</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4">
            <div class="text-[10px] font-bold uppercase text-slate-400">RevPAR</div>
            <div class="text-2xl font-black text-emerald-700 mt-1 font-mono-num">${fmtRp(revpar)}</div>
            <div class="text-[11px] text-slate-500 mt-1">Room Revenue &divide; Available Rooms</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4">
            <div class="text-[10px] font-bold uppercase text-slate-400">Total Collected / Piutang</div>
            <div class="text-xl font-black text-slate-900 mt-1 font-mono-num">${fmtRp(totalCollected)}</div>
            <div class="text-[11px] text-rose-600 font-bold mt-1">Outstanding: ${fmtRp(outstandingBalance)}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- 5-STEP NIGHT AUDIT SOP -->
          <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold text-slate-900">🌙 Prosedur Night Audit 5 Tahap (${doneSteps}/5 Selesai)</h3>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${doneSteps === 5 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${doneSteps === 5 ? 'Siap Roll Date' : 'Dalam Proses'}</span>
            </div>
            <div class="space-y-2.5">
              ${steps.map(st => {
                const checked = !!proState.auditSteps[st.key];
                return `
                  <label class="flex items-start gap-3 p-3 rounded-xl border ${checked ? 'bg-emerald-50/70 border-emerald-300' : 'bg-slate-50/60 border-slate-200'} cursor-pointer">
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="HotelProSim.toggleAuditStep('${st.key}')" class="mt-0.5">
                    <div class="text-xs">
                      <div class="font-extrabold text-slate-900">${st.title}</div>
                      <div class="text-[11px] text-slate-600 mt-0.5">${st.desc}</div>
                    </div>
                  </label>
                `;
              }).join('')}
            </div>
            <div class="flex flex-wrap gap-2 pt-2">
              <button onclick="HotelProSim.executeRollDate()" class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer">
                ✅ Selesaikan Night Audit &amp; Roll Business Date
              </button>
              <button onclick="HotelProSim.printFlashReport()" class="px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold cursor-pointer">
                📄 Pratinjau &amp; Cetak Flash Report
              </button>
            </div>
          </div>

          <!-- DYNAMIC PRICING & YIELD MANAGEMENT SIMULATOR -->
          <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h3 class="text-sm font-extrabold text-slate-900">📈 Dynamic Pricing &amp; Yield Simulator (Bali Market)</h3>
              <p class="text-xs text-slate-500">Simulasi penentuan BAR (Best Available Rate) &amp; perhitungan potongan komisi OTA (Traveloka/Booking.com/Agoda).</p>
            </div>

            <div class="space-y-3 text-xs">
              <div>
                <label class="font-bold text-slate-700 block mb-1">Musim Pariwisata Bali</label>
                <select onchange="HotelProSim.updateYield('season', this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="low" ${yc.season === 'low' ? 'selected' : ''}>Low Season (-15% BAR)</option>
                  <option value="high" ${yc.season === 'high' ? 'selected' : ''}>High Season (+15% BAR)</option>
                  <option value="peak" ${yc.season === 'peak' ? 'selected' : ''}>Peak Season / Lebaran / Nataru (+35% BAR)</option>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="font-bold text-slate-700 block mb-1">Base Rate (Rp)</label>
                  <input type="number" step="50000" value="${yc.baseRate}" onchange="HotelProSim.updateYield('baseRate', Number(this.value))" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num">
                </div>
                <div>
                  <label class="font-bold text-slate-700 block mb-1">Komisi OTA (%)</label>
                  <input type="number" min="0" max="35" value="${yc.otaComm}" onchange="HotelProSim.updateYield('otaComm', Number(this.value))" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num">
                </div>
              </div>
              <div>
                <label class="font-bold text-slate-700 block mb-1">Target Occupancy: <span class="text-teal-700 font-mono-num">${yc.occTarget}%</span></label>
                <input type="range" min="20" max="100" value="${yc.occTarget}" oninput="HotelProSim.updateYield('occTarget', Number(this.value))" class="w-full">
              </div>
            </div>

            <div class="rounded-2xl bg-slate-900 text-white p-4 space-y-2 text-xs">
              <div class="flex justify-between"><span class="text-slate-400">Rekomendasi BAR (Direct)</span><strong class="font-mono-num text-amber-300">${fmtRp(barRate)}</strong></div>
              <div class="flex justify-between"><span class="text-slate-400">Net Diterima dari OTA (-${yc.otaComm}%)</span><strong class="font-mono-num text-emerald-300">${fmtRp(otaNet)}</strong></div>
              <div class="flex justify-between"><span class="text-slate-400">Proyeksi Room Revenue/Hari</span><strong class="font-mono-num">${fmtRp(estDailyRev)}</strong></div>
              <div class="flex justify-between border-t border-slate-700 pt-2"><span class="text-slate-300 font-bold">Proyeksi RevPAR</span><strong class="font-mono-num text-teal-300 text-sm">${fmtRp(estRevPar)}</strong></div>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // =========================================================================
  // ACTIONS CONTROLLER
  // =========================================================================
  window.HotelProSim = {
    addErrand(e) {
      e.preventDefault();
      const tamu = document.getElementById('proErrTamu').value.trim();
      const roomNo = document.getElementById('proErrRoom').value.trim();
      const tipe = document.getElementById('proErrTipe').value;
      const koper = Number(document.getElementById('proErrKoper').value) || 1;
      const bellboy = document.getElementById('proErrBellboy').value.trim() || 'Siswa Bellboy';
      const catatan = document.getElementById('proErrCat').value.trim();
      const now = new Date();
      proState.errands.unshift({
        id: 'ERR-' + Date.now(),
        tagNo: 'TAG-' + String(now.getFullYear()) + '-' + String(proState.errands.length + 1).padStart(2, '0'),
        tamu, roomNo, tipe, koper, bellboy,
        status: tipe === 'Luggage Storage' ? 'Stored' : 'In Transit',
        waktu: now.toTimeString().slice(0, 5),
        catatan
      });
      saveProState();
      if (typeof toast === 'function') toast('Errand Card & Luggage Tag berhasil dibuat!', 'success');
      if (typeof renderPms === 'function') renderPms();
    },

    updateErrandStatus(id, st) {
      const item = proState.errands.find(x => x.id === id);
      if (item) { item.status = st; saveProState(); }
      if (typeof renderPms === 'function') renderPms();
    },

    deleteErrand(id) {
      proState.errands = proState.errands.filter(x => x.id !== id);
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    printLuggageTag(id) {
      const e = proState.errands.find(x => x.id === id);
      if (!e) return;
      const area = document.getElementById('printArea');
      if (!area) return;
      area.innerHTML = `
        <div style="max-width:340px;margin:0 auto;border:2px solid #0f172a;border-radius:14px;padding:18px;font-family:'Plus Jakarta Sans',sans-serif;">
          <div style="text-align:center;border-bottom:2px dashed #94a3b8;padding-bottom:10px;margin-bottom:12px;">
            <div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#0f766e;">SKeMSA TEACHING HOTEL &bull; DENPASAR</div>
            <div style="font-size:18px;font-weight:900;margin-top:2px;">LUGGAGE CLAIM TAG</div>
            <div style="font-family:monospace;font-size:14px;font-weight:800;color:#b45309;margin-top:4px;">${esc(e.tagNo)}</div>
          </div>
          <table style="width:100%;font-size:12px;line-height:1.7;">
            <tr><td><strong>Guest Name</strong></td><td>: ${esc(e.tamu)}</td></tr>
            <tr><td><strong>Room No</strong></td><td>: <strong>${esc(e.roomNo)}</strong></td></tr>
            <tr><td><strong>Service</strong></td><td>: ${esc(e.tipe)}</td></tr>
            <tr><td><strong>Pieces</strong></td><td>: ${e.koper} item(s)</td></tr>
            <tr><td><strong>Bellboy</strong></td><td>: ${esc(e.bellboy)}</td></tr>
            <tr><td><strong>Notes</strong></td><td>: ${esc(e.catatan || '-')}</td></tr>
          </table>
          <div style="margin-top:14px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:10px;color:#475569;text-align:center;">
            Simpan potongan ini untuk pengambilan bagasi di Bell Desk &bull; SMK Muhammadiyah Denpasar
          </div>
        </div>
      `;
      window.print();
    },

    addRequest(e) {
      e.preventDefault();
      proState.requests.unshift({
        id: 'REQ-' + Date.now(),
        roomNo: document.getElementById('proReqRoom').value.trim(),
        jenis: document.getElementById('proReqJenis').value,
        detail: document.getElementById('proReqDetail').value.trim(),
        prioritas: document.getElementById('proReqPrio').value,
        status: 'Pending',
        created: new Date().toTimeString().slice(0, 5)
      });
      saveProState();
      if (typeof toast === 'function') toast('Guest Request dicatat ke dispatch!', 'success');
      if (typeof renderPms === 'function') renderPms();
    },

    cycleRequestStatus(id) {
      const rq = proState.requests.find(x => x.id === id);
      if (!rq) return;
      rq.status = rq.status === 'Pending' ? 'In Progress' : rq.status === 'In Progress' ? 'Completed' : 'Pending';
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    answerComplaint(caseId, optIdx) {
      const c = COMPLAINT_CASES.find(x => x.id === caseId);
      if (!c || !c.options[optIdx]) return;
      const opt = c.options[optIdx];
      proState.complaintAnswers[caseId] = { idx: optIdx, score: opt.score, feedback: opt.feedback };
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    resetComplaints() {
      proState.complaintAnswers = {};
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    placeTableItem(itemId, zone) {
      if (!zone) delete proState.tablePlaced[itemId];
      else proState.tablePlaced[itemId] = zone;
      proState.tableChecked = false;
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    checkTableSetup() {
      proState.tableChecked = true;
      saveProState();
      const ok = TABLE_ITEMS.filter(it => proState.tablePlaced[it.id] === it.zone).length;
      if (typeof toast === 'function') toast(`Evaluasi Table Setup: ${ok}/${TABLE_ITEMS.length} peralatan tepat posisi!`, ok === TABLE_ITEMS.length ? 'success' : 'info');
      if (typeof renderPms === 'function') renderPms();
    },

    autoFillTableSetup() {
      TABLE_ITEMS.forEach(it => { proState.tablePlaced[it.id] = it.zone; });
      proState.tableChecked = true;
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    resetTableSetup() {
      proState.tablePlaced = {};
      proState.tableChecked = false;
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    toggleSequence(step) {
      proState.sequenceDone[step] = !proState.sequenceDone[step];
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    resetSequence() {
      proState.sequenceDone = {};
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    toggleAuditStep(k) {
      proState.auditSteps[k] = !proState.auditSteps[k];
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    updateYield(field, val) {
      proState.yieldCalc[field] = val;
      saveProState();
      if (typeof renderPms === 'function') renderPms();
    },

    executeRollDate() {
      const done = Object.values(proState.auditSteps).filter(Boolean).length;
      if (done < 5) {
        if (typeof toast === 'function') toast('Selesaikan seluruh 5 tahap checklist Night Audit terlebih dahulu!', 'error');
        return;
      }
      const d = new Date(proState.auditBusinessDate + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      proState.auditBusinessDate = d.toISOString().slice(0, 10);
      proState.auditSteps = { s1: false, s2: false, s3: false, s4: false, s5: false };
      saveProState();
      if (typeof toast === 'function') toast(`Night Audit selesai! Business Date bergulir ke ${proState.auditBusinessDate}`, 'success');
      if (typeof renderPms === 'function') renderPms();
    },

    printFlashReport() {
      const rooms = (typeof pmsState !== 'undefined' && Array.isArray(pmsState.rooms)) ? pmsState.rooms : [];
      const rsvs = (typeof pmsState !== 'undefined' && Array.isArray(pmsState.reservations)) ? pmsState.reservations : [];
      const totalRooms = rooms.length || 12;
      const ooo = rooms.filter(r => r.status === 'OOO').length;
      const avail = Math.max(1, totalRooms - ooo);
      const occ = rooms.filter(r => r.status === 'OCC').length;
      let roomRev = 0, extraRev = 0, paid = 0, bal = 0;
      rsvs.forEach(r => {
        if (r.status === 'Checked-In' || r.status === 'Checked-Out') {
          const f = typeof calcFolio === 'function' ? calcFolio(r) : { roomTotal: 0, extraTotal: 0, paid: 0, balance: 0 };
          roomRev += f.roomTotal; extraRev += f.extraTotal; paid += f.paid; bal += f.balance;
        }
      });
      const adr = occ > 0 ? Math.round(roomRev / occ) : 0;
      const revpar = Math.round(roomRev / avail);
      const area = document.getElementById('printArea');
      if (!area) return;
      area.innerHTML = `
        <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:740px;margin:0 auto;">
          <div style="display:flex;justify-content:space-between;border-bottom:2px solid #0f172a;padding-bottom:10px;margin-bottom:16px;">
            <div>
              <div style="font-size:18px;font-weight:900;">MANAGER'S DAILY FLASH REPORT (NIGHT AUDIT)</div>
              <div style="font-size:11px;color:#475569;">SKeMSA Teaching Hotel &bull; SMK Muhammadiyah Denpasar &bull; Prodi Perhotelan</div>
            </div>
            <div style="text-align:right;font-size:11px;">
              <div><strong>Business Date:</strong> ${esc(proState.auditBusinessDate)}</div>
              <div><strong>Dicetak:</strong> ${new Date().toLocaleString('id-ID')}</div>
            </div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:18px;">
            <thead><tr style="background:#f1f5f9;"><th style="border:1px solid #cbd5e1;padding:8px;text-align:left;">Indikator Operasional Hotel</th><th style="border:1px solid #cbd5e1;padding:8px;text-align:right;">Nilai</th></tr></thead>
            <tbody>
              <tr><td style="border:1px solid #cbd5e1;padding:8px;">Total Rooms / Available Rooms / Out of Order (OOO)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">${totalRooms} / ${avail} / ${ooo}</td></tr>
              <tr><td style="border:1px solid #cbd5e1;padding:8px;">Rooms Occupied (OCC) &amp; Occupancy %</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>${occ} Kamar (${((occ / avail) * 100).toFixed(1)}%)</strong></td></tr>
              <tr><td style="border:1px solid #cbd5e1;padding:8px;">Total Room Revenue</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">${fmtRp(roomRev)}</td></tr>
              <tr><td style="border:1px solid #cbd5e1;padding:8px;">Total F&amp;B / Laundry / Extra Revenue</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">${fmtRp(extraRev)}</td></tr>
              <tr><td style="border:1px solid #cbd5e1;padding:8px;"><strong>ADR (Average Daily Rate)</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>${fmtRp(adr)}</strong></td></tr>
              <tr><td style="border:1px solid #cbd5e1;padding:8px;"><strong>RevPAR (Revenue Per Available Room)</strong></td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;"><strong>${fmtRp(revpar)}</strong></td></tr>
              <tr><td style="border:1px solid #cbd5e1;padding:8px;">Total Cashier Collected (Paid)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">${fmtRp(paid)}</td></tr>
              <tr><td style="border:1px solid #cbd5e1;padding:8px;">Guest Ledger Outstanding Balance</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:right;">${fmtRp(bal)}</td></tr>
            </tbody>
          </table>
          <div style="display:flex;justify-content:space-between;margin-top:36px;text-align:center;font-size:11px;">
            <div style="width:40%;">Night Auditor (Siswa Praktik)<div style="height:52px;"></div>_________________________</div>
            <div style="width:40%;">Front Office Manager / Guru Pembimbing<div style="height:52px;"></div>_________________________</div>
          </div>
        </div>
      `;
      window.print();
    }
  };
})();
