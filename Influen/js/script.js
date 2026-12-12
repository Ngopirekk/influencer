        /* ===== KONFIGURASI SUPABASE: isi dua nilai ini (Project Settings > API) ===== */
        const SUPABASE_URL = 'https://kmifcxoaabqncuoumiiv.supabase.co', SUPABASE_KEY = 'sb_publishable_UZ-aqUB_JVUMS5qX0zhK5Q_gL48nqAm';
        // Ganti GANTI-DOMAIN-WEBSITE dengan alamat website order kamu (tempat pesan_jasa.html berada). Jangan hapus ?ref=
        const REF_BASE = 'https://GANTI-DOMAIN-WEBSITE/?ref=';
        let SLUG = 'celialia';
        const DB = (SUPABASE_URL.startsWith('https://') && window.supabase) ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null; // null = mode demo

        const vLogin = document.getElementById('view-login');
        const vDash = document.getElementById('view-dash');
        function showView(v) {
            vLogin.classList.toggle('active', v === 'login');
            vDash.classList.toggle('active', v === 'dash');
            window.scrollTo(0, 0);
        }

        /* ===== LOGIN ===== */
        const pw = document.getElementById('password');
        /* Cegah sandi terisi otomatis (autofill browser): kosongkan kolom sandi kalau bukan diketik pengguna */
        let pwTyped = false;
        ['keydown', 'paste'].forEach(ev => pw.addEventListener(ev, () => { pwTyped = true; }));
        function clearAutofill() {
            if (!pwTyped && document.activeElement !== pw) pw.value = '';
            ['st-p0', 'st-p1', 'st-p2'].forEach(id => { const el = document.getElementById(id); if (el && document.activeElement !== el && !el.dataset.typed) el.value = ''; });
        }
        ['st-p0', 'st-p1', 'st-p2'].forEach(id => { const el = document.getElementById(id); if (el) ['keydown', 'paste'].forEach(ev => el.addEventListener(ev, () => { el.dataset.typed = '1'; })); });
        [0, 150, 500, 1200, 2500].forEach(t => setTimeout(clearAutofill, t));
        window.addEventListener('pageshow', () => { pwTyped = false; clearAutofill(); });
        document.getElementById('togglePw').addEventListener('click', () => {
            pw.type = pw.type === 'password' ? 'text' : 'password';
        });
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('username').value.trim();
            const err = document.getElementById('errMsg');
            if (!u || !pw.value) { err.textContent = 'Email dan kata sandi wajib diisi.'; err.classList.add('show'); return; }
            err.classList.remove('show');
            if (!DB) { showView('dash'); return; }
            DB.auth.signInWithPassword({ email: u, password: pw.value }).then(({ error }) => {
                if (error) { err.textContent = 'Email atau kata sandi salah.'; err.classList.add('show'); return; }
                mfaGate().then(ok => { if (!ok) { err.textContent = 'Kode 2FA salah atau dibatalkan.'; err.classList.add('show'); return; } showView('dash'); loadAll(); });
            });
        });

        /* ===== DASHBOARD ===== */
        const modal = document.getElementById('logoutModal');
        const toast = document.getElementById('toast');
        function showToast(t) { toast.textContent = t; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 1800); }
        function copyText(txt, msg) {
            (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).catch(() => { }).finally(() => showToast(msg));
        }
        document.getElementById('openLogout').addEventListener('click', () => modal.classList.add('open'));
        document.getElementById('cancelLogout').addEventListener('click', () => modal.classList.remove('open'));
        modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.classList.remove('open'); });
        document.getElementById('confirmLogout').addEventListener('click', () => {
            if (DB) { mitraOffline(); DB.auth.signOut(); }
            modal.classList.remove('open');
            pw.value = ''; pwTyped = false;
            showView('login');
        });
        document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
            copyText(document.getElementById('refUrl').textContent, 'Tautan referral disalin');
        }));
        document.querySelector('[data-copy-code]').addEventListener('click', () => copyText(document.querySelector('.rf-code').textContent.trim(), 'Kode kupon disalin'));


        /* ===== NAVIGASI SIDEBAR (Dashboard <-> Kode & Link Referral) ===== */
        const navLinks = document.querySelectorAll('#view-dash aside nav a');
        const panes = { home: document.getElementById('pane-home'), ref: document.getElementById('pane-ref'), hist: document.getElementById('pane-hist'), wd: document.getElementById('pane-wd'), set: document.getElementById('pane-set') };
        const paneIdx = { home: 0, ref: 1, hist: 2, wd: 3, set: 4 };
        function showPane(name) {
            Object.entries(panes).forEach(([k, el]) => el.classList.toggle('active', k === name));
            navLinks.forEach((a, i) => a.classList.toggle('active', i === paneIdx[name]));
            window.scrollTo(0, 0);
        }
        navLinks.forEach((a, i) => a.addEventListener('click', e => {
            e.preventDefault();
            const n = Object.keys(paneIdx).find(k => paneIdx[k] === i);
            if (n) showPane(n);
        }));
        document.getElementById('confirmLogout').addEventListener('click', () => showPane('home'));

        /* ===== HALAMAN KODE & LINK REFERRAL ===== */
        let rfSrc = 'tiktok';
        function rfBuild() {
            const page = document.getElementById('rf-landing').value;
            const lab = document.getElementById('rf-label').value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
            let u = REF_BASE + SLUG + '&src=' + rfSrc;
            if (page) u += '&page=' + page;
            if (lab) u += '&utm_campaign=' + lab;
            document.getElementById('rf-url').textContent = u;
            return u;
        }
        document.querySelectorAll('#view-dash .rf-tile').forEach(t => t.addEventListener('click', () => {
            document.querySelectorAll('#view-dash .rf-tile').forEach(x => x.classList.remove('on'));
            t.classList.add('on'); rfSrc = t.dataset.src; rfBuild();
        }));
        document.getElementById('rf-landing').addEventListener('change', rfBuild);
        document.getElementById('rf-label').addEventListener('input', rfBuild);
        document.getElementById('rf-copylink').addEventListener('click', () => copyText(rfBuild(), 'Tautan disalin'));
        document.getElementById('rf-copycode').addEventListener('click', () => copyText(document.querySelector('.rf-code').textContent.trim(), 'Kode kupon disalin'));
        document.querySelectorAll('#view-dash .rf-rowcopy').forEach(b => b.addEventListener('click', () => {
            copyText(b.closest('tr').dataset.link, 'Tautan disalin');
        }));
        document.getElementById('rf-sort').addEventListener('change', e => {
            const k = e.target.value, tb = document.getElementById('rf-tbody');
            [...tb.querySelectorAll('tr')].sort((a, b) => b.dataset[k] - a.dataset[k]).forEach(r => tb.appendChild(r));
        });
        document.getElementById('rf-dlqr').addEventListener('click', () => {
            const svg = new XMLSerializer().serializeToString(document.getElementById('rf-qr'));
            const blob = new Blob([svg], { type: 'image/svg+xml' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = 'qr-' + SLUG + '.svg';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            showToast('QR Code diunduh');
        });
        document.getElementById('rf-share').addEventListener('click', () => {
            const u = rfBuild();
            if (navigator.share) navigator.share({ title: 'EduService', url: u }).catch(() => { });
            else copyText(u, 'Tautan disalin');
        });


        /* ===== HALAMAN LAYANAN & MATERI PROMOSI ===== */
        document.querySelectorAll('#view-dash [data-svlink]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.svlink, 'Link khusus disalin')));
        let ASSETS = [];
        document.querySelectorAll('#view-dash #pane-svc [data-soon]').forEach((b, i) => b.addEventListener('click', () => {
            if (!DB) return showToast('Hubungkan ke database dulu');
            const lb = b.textContent.trim() || ('tombol ' + (i + 1)), a = ASSETS.find(x => x.slot === i + 1 && /^https?:\/\//.test(x.url || ''));
            if (a) window.open(a.url, '_blank', 'noopener'); else showToast('Link untuk "' + lb + '" belum diisi');
        }));
        document.getElementById('sv-master').addEventListener('click', () => copyText(REF_BASE + SLUG, 'Link master disalin'));
        document.querySelectorAll('#view-dash .sv-cp').forEach(b => b.addEventListener('click', () => {
            copyText(b.closest('.sv-script').querySelector('.sv-box').innerText.trim(), 'Teks disalin');
        }));
        document.querySelectorAll('#view-dash .sv-tab').forEach(t => t.addEventListener('click', () => {
            document.querySelectorAll('#view-dash .sv-tab').forEach(x => x.classList.remove('on'));
            t.classList.add('on');
            const el = document.getElementById(t.dataset.target);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }));


        /* ===== HALAMAN RIWAYAT TRANSAKSI & REFERRAL ===== */
        const hsBody = document.getElementById('hs-body');
        let hsRows = [...hsBody.querySelectorAll('tr[data-st]')];
        let hsStatus = '';
        let hsPage = 1, hsSig = '', hsMatch = null;
        const PS = 10;
        function perOk(ts) {
            const v = document.getElementById('hs-month').value;
            if (v === 'all' || !ts) return true;
            const d = new Date(ts), n = new Date(), m0 = new Date(n.getFullYear(), n.getMonth(), 1);
            if (v === 'm0') return d >= m0;
            if (v === 'm1') return d >= new Date(n.getFullYear(), n.getMonth() - 1, 1) && d < m0;
            return d >= new Date(n.getFullYear(), n.getMonth() - 2, 1);
        }
        function pgRender(el, total, page, go) {
            const pages = Math.max(1, Math.ceil(total / PS)); el.hidden = total <= PS;
            let h = '<button type="button" class="' + (page === 1 ? 'dis' : '') + '" data-p="' + (page - 1) + '">‹ Sebelumnya</button>', last = 0;
            for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) {
                if (i - last > 1) h += '<span>...</span>';
                h += '<button type="button" class="' + (i === page ? 'on' : '') + '" data-p="' + i + '">' + i + '</button>'; last = i;
            }
            h += '<button type="button" class="nx' + (page === pages ? ' dis' : '') + '" data-p="' + (page + 1) + '">Selanjutnya ›</button>';
            el.innerHTML = h;
            el.onclick = e => { const b = e.target.closest('button[data-p]'); if (b && !b.classList.contains('dis')) go(+b.dataset.p); };
        }
        function hsApply() {
            const q = document.getElementById('hs-q').value.trim().toLowerCase();
            const ch = document.getElementById('hs-chan').value, per = document.getElementById('hs-month').value;
            const sig = [q, ch, hsStatus, per].join('|'); if (sig !== hsSig) { hsSig = sig; hsPage = 1; }
            hsMatch = hsRows.filter(r => (!hsStatus || r.dataset.st === hsStatus) && (!ch || r.dataset.src === ch) && (!q || r.dataset.q.includes(q)) && perOk(r.dataset.ts));
            const from = (hsPage - 1) * PS;
            hsRows.forEach(r => { r.hidden = true; });
            hsMatch.slice(from, from + PS).forEach(r => { r.hidden = false; });
            document.getElementById('hs-none').hidden = hsMatch.length !== 0;
            document.getElementById('hs-count').innerHTML = hsMatch.length
                ? 'Menampilkan <b>' + (from + 1) + '-' + Math.min(from + PS, hsMatch.length) + '</b> dari <b>' + hsMatch.length + '</b> transaksi'
                : 'Tidak ada transaksi';
            pgRender(document.getElementById('hs-pg'), hsMatch.length, hsPage, p => { hsPage = p; hsApply(); });
        }
        document.querySelectorAll('#hs-pills .hs-pill').forEach(b => b.addEventListener('click', () => {
            document.querySelectorAll('#hs-pills .hs-pill').forEach(x => x.classList.remove('on'));
            b.classList.add('on'); hsStatus = b.dataset.st; hsApply();
        }));
        document.getElementById('hs-q').addEventListener('input', hsApply);
        document.getElementById('hs-chan').addEventListener('change', hsApply);
        document.getElementById('hs-month').addEventListener('change', hsApply);
        document.getElementById('hs-csv').addEventListener('click', () => {
            const vis = (hsMatch || hsRows.filter(r => !r.hidden));
            const esc = v => '"' + String(v).replace(/"/g, '""') + '"';
            const lines = [['ID Pesanan', 'Waktu Masuk', 'Nama Siswa', 'Jenjang', 'Jenis Jasa', 'Detail', 'Nilai Pesanan (Rp)', 'Sumber Link', 'Status']];
            vis.forEach(r => { const d = r.dataset; lines.push([d.id, d.time, d.name, d.level, d.job, d.detail, d.val, d.srcl, d.stl]); });
            const csv = '﻿' + lines.map(l => l.map(esc).join(',')).join('\r\n');
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
            a.download = 'riwayat-transaksi-' + SLUG + '.csv';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            showToast('CSV diunduh (' + vis.length + ' transaksi)');
        });
        document.getElementById('hs-xls').addEventListener('click', () => {
            const vis = (hsMatch || hsRows.filter(r => !r.hidden));
            const e = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
            const head = ['ID Pesanan', 'Waktu Masuk', 'Nama Siswa', 'Jenjang', 'Jenis Jasa', 'Detail', 'Nilai Pesanan (Rp)', 'Sumber Link', 'Status'];
            let h = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body><table border="1"><tr>' + head.map(x => '<th>' + x + '</th>').join('') + '</tr>';
            vis.forEach(r => { const d = r.dataset; h += '<tr>' + [d.id, d.time, d.name, d.level, d.job, d.detail, d.val, d.srcl, d.stl].map(x => '<td>' + e(x) + '</td>').join('') + '</tr>'; });
            h += '</table></body></html>';
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob(['\ufeff' + h], { type: 'application/vnd.ms-excel;charset=utf-8' }));
            a.download = 'riwayat-transaksi-' + SLUG + '.xls';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            showToast('Excel diunduh (' + vis.length + ' transaksi)');
        });
        document.getElementById('hs-copylink').addEventListener('click', () => copyText(REF_BASE + SLUG, 'Tautan disalin'));
        document.getElementById('hs-qr').addEventListener('click', () => showPane('ref'));
        document.getElementById('hs-escrow').addEventListener('click', () => showToast('Dana pending dilepas maksimal 72 jam setelah hasil diterima'));
        document.getElementById('hs-guide').addEventListener('click', komisiGuide);


        /* ===== HALAMAN TARIK SALDO & KOMISI ===== */
        let wdSaldo = 0; const wdMin = 250000;
        const wdIn = document.getElementById('wd-amount');
        const wdBox = document.getElementById('wd-box');
        const wdErr = document.getElementById('wd-err');
        const wdGo = document.getElementById('wd-go');
        const KOMISI_PERSEN = 10; // komisi mitra dari total harga pesanan yang memakai kode kupon
        const wdFmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        const wdVal = () => parseInt(wdIn.value.replace(/\D/g, ''), 10) || 0;
        function wdRender() {
            const n = wdVal();
            let msg = '';
            if (n > wdSaldo) msg = 'Nominal melebihi saldo yang tersedia (Rp ' + wdFmt(wdSaldo) + ').';
            else if (n > 0 && n < wdMin) msg = 'Penarikan minimal Rp ' + wdFmt(wdMin) + '.';
            wdErr.textContent = msg;
            wdBox.classList.toggle('err', !!msg);
            wdGo.disabled = !(n >= wdMin && n <= wdSaldo) || !document.querySelector('#wd-tiles .wd-tile');
            document.getElementById('wd-s1').textContent = 'Rp ' + wdFmt(n);
            document.getElementById('wd-s2').textContent = 'Rp ' + wdFmt(n);
            document.querySelectorAll('#wd-chips .wd-chip').forEach(c => c.classList.toggle('on', +c.dataset.v === n));
        }
        wdIn.addEventListener('input', () => {
            const d = wdIn.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
            wdIn.value = d ? wdFmt(d) : '';
            wdRender();
        });
        document.getElementById('wd-clear').addEventListener('click', () => { wdIn.value = ''; wdRender(); wdIn.focus(); });
        document.querySelectorAll('#wd-chips .wd-chip').forEach(c => c.addEventListener('click', () => { wdIn.value = wdFmt(c.dataset.v); wdRender(); }));
        document.querySelectorAll('#wd-tiles .wd-tile').forEach(t => t.addEventListener('click', () => {
            document.querySelectorAll('#wd-tiles .wd-tile').forEach(x => x.classList.remove('on'));
            t.classList.add('on');
        }));
        function wdSaldoRender() {
            document.querySelectorAll('[data-saldo]').forEach(el => { el.textContent = el.dataset.saldo === 'n' ? wdFmt(wdSaldo) : 'Rp ' + wdFmt(wdSaldo); });
            const all = document.getElementById('wd-all');
            all.dataset.v = wdSaldo; all.textContent = 'Semua Saldo (Rp ' + wdFmt(wdSaldo) + ')';
            document.querySelector('#pane-wd .wd-step small b').textContent = 'Rp ' + wdFmt(wdSaldo);
        }
        wdGo.addEventListener('click', () => {
            const n = wdVal(), t = document.querySelector('#wd-tiles .wd-tile.on');
            if (n < wdMin || n > wdSaldo) return;
            if (!t) return showToast('Pilih atau tambahkan saluran tujuan dulu');
            if (DB) {
                const nm = t.dataset.num.replace(/\D/g, ''), mk = nm.length > 6 ? nm.slice(0, 4) + '-****-' + nm.slice(-3) : nm;
                wdGo.disabled = true;
                DB.rpc('mitra_request_withdrawal', { p_amount: n, p_channel: t.dataset.name, p_mask: mk }).then(({ error }) => {
                    if (error) { showToast(error.message); wdRender(); return; }
                    wdIn.value = ''; loadAll();
                    showToast('Penarikan Rp ' + wdFmt(n) + ' ke ' + t.dataset.name + ' diajukan');
                });
                return;
            }
            const now = new Date(), pad = x => String(x).padStart(2, '0');
            const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][now.getMonth()];
            const id = 'WD-' + now.getFullYear() + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + pad(now.getMinutes());
            const date = pad(now.getDate()) + ' ' + mon + ' ' + now.getFullYear(), time = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ' WIB';
            const bca = t.dataset.name.includes('BCA'), short = bca ? 'BCA' : 'GoPay';
            const parts = t.dataset.num.split('-'), mask = parts[0] + '-****-' + parts[parts.length - 1];
            const tr = document.createElement('tr');
            Object.assign(tr.dataset, { id, date, time, ch: short + ' ' + mask, val: n, fee: 0, st: 'Diproses' });
            tr.innerHTML = '<td><span class="wd-id">#' + id + '</span></td>' +
                '<td class="wd-dt">' + date + '<small>' + time + '</small></td>' +
                '<td><div class="wd-cn"><i' + (bca ? '' : ' class="g"') + '>' + short[0] + '</i><div><b>' + short + '</b><small>' + mask + '</small></div></div></td>' +
                '<td class="wd-nom">Rp<br>' + wdFmt(n) + '</td><td class="wd-fee">Rp 0</td>' +
                '<td><span class="wd-ok" style="background:#fef3c7;color:#92400e">Sedang<br>Diproses</span></td>' +
                '<td><button type="button" class="wd-rc">Menunggu</button></td>';
            tr.querySelector('.wd-rc').addEventListener('click', () => showToast('Resi tersedia setelah penarikan selesai'));
            document.getElementById('wd-body').prepend(tr);
            wdSaldo -= n; wdSaldoRender();
            wdIn.value = ''; wdRender();
            showToast('Penarikan Rp ' + wdFmt(n) + ' ke ' + t.dataset.name + ' diajukan');
        });
        document.getElementById('wd-add').addEventListener('click', addChannel);
        let wdFilt = 0; const wdFl = ['', 'Sukses Selesai', 'Diproses'];
        document.getElementById('wd-filter').addEventListener('click', () => {
            wdFilt = (wdFilt + 1) % wdFl.length;
            wdPage = 1; wdApply();
            showToast(wdFl[wdFilt] ? 'Menampilkan: ' + wdFl[wdFilt] : 'Menampilkan semua status');
        });
        document.querySelectorAll('#wd-body .wd-rc').forEach(b => b.addEventListener('click', () => showToast('Berkas resi belum disambungkan')));
        document.getElementById('wd-csv').addEventListener('click', () => {
            const esc = v => '"' + String(v).replace(/"/g, '""') + '"';
            const lines = [['ID Penarikan', 'Tanggal', 'Waktu', 'Saluran Tujuan', 'Nominal Bersih (Rp)', 'Biaya Kliring (Rp)', 'Status']];
            document.querySelectorAll('#wd-body tr').forEach(r => { const d = r.dataset; lines.push([d.id, d.date, d.time, d.ch, d.val, d.fee, d.st]); });
            const csv = '﻿' + lines.map(l => l.map(esc).join(',')).join('\r\n');
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
            a.download = 'riwayat-pencairan-' + SLUG + '.csv';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            showToast('CSV diunduh');
        });
        wdRender();


        /* ===== HALAMAN PENGATURAN PROFIL ===== */
        const stBio = document.getElementById('st-bio');
        const stCnt = document.getElementById('st-cnt');
        const stCount = () => { stCnt.textContent = stBio.value.length + '/160 Karakter'; };
        stBio.addEventListener('input', stCount); stCount();
        document.querySelectorAll('#pane-set .st-eye').forEach(b => b.addEventListener('click', () => {
            const i = document.getElementById(b.dataset.t);
            i.type = i.type === 'password' ? 'text' : 'password';
        }));
        const stBtn = document.getElementById('st-save');
        const stFields = () => [...document.querySelectorAll('#pane-set input[data-def], #pane-set select[data-def], #pane-set textarea[data-def]')];
        let SOSD = null; /* draf akun sosmed (belum disimpan) */
        const sosCur = () => SOSD || PF.socials || [];
        const sosDirty = () => SOSD !== null && JSON.stringify(SOSD) !== JSON.stringify(PF.socials || []);
        const stDirty = () => stFields().some(el => el.value !== el.dataset.def) || sosDirty();
        function stRefresh() { const d = stDirty(); stBtn.disabled = !d; const act = document.querySelector('#pane-set .st-act'); if (act) act.style.display = d ? 'flex' : 'none'; }
        ['input', 'change'].forEach(ev => document.getElementById('pane-set').addEventListener(ev, stRefresh));
        stBtn.addEventListener('click', async () => {
            if (!stDirty()) return showToast('Belum ada perubahan');
            const nm = document.getElementById('st-name').value.trim(), em = document.getElementById('st-email').value.trim();
            const un = document.getElementById('st-user').value.trim().toLowerCase(), waRaw = document.getElementById('st-wa').value.trim(), wa = waRaw.replace(/\D/g, '');
            if (!nm) return showToast('Nama lengkap tidak boleh kosong');
            if (!/^\S+@\S+\.\S+$/.test(em)) return showToast('Format email belum valid');
            if (un && !/^[a-z0-9._]{3,30}$/.test(un)) return showToast('Username 3-30 karakter: huruf kecil, angka, titik, garis bawah');
            if (waRaw && (wa.length < 9 || wa.length > 15)) return showToast('Nomor WhatsApp belum valid');
            const commit = () => stFields().forEach(el => { el.dataset.def = el.value; });
            if (!(DB && me)) { commit(); if (sosDirty()) { PF.socials = SOSD; } SOSD = null; stRefresh(); return showToast('Perubahan profil disimpan'); }
            stBtn.disabled = true;
            try {
                const row = { full_name: nm, bio: stBio.value, username: un || null, phone: wa ? '+62' + wa.replace(/^0/, '').replace(/^62/, '') : null, prefs: { ...(PF.prefs || {}), niche: document.getElementById('st-niche').value } };
                if (sosDirty()) row.socials = SOSD;
                let emailChanged = false;
                if (em.toLowerCase() !== String(me.email || '').toLowerCase()) {
                    const r = await DB.auth.updateUser({ email: em });
                    if (r.error) throw r.error;
                    row.email = em; emailChanged = true;
                }
                const { data, error } = await DB.from('mitra_profiles').update(row).eq('id', me.id).select('id');
                if (error) throw error;
                if (!(data && data.length)) throw { message: 'tidak diizinkan (cek kebijakan RLS)' };
                commit(); if (sosDirty()) { PF.socials = SOSD; } SOSD = null; stRefresh(); loadAll();
                showToast(emailChanged ? 'Profil disimpan. Cek email baru untuk konfirmasi perubahan email.' : 'Perubahan profil disimpan');
            } catch (e) {
                stRefresh();
                showToast(e && e.code === '23505' ? 'Username sudah dipakai mitra lain' : 'Gagal menyimpan: ' + ((e && e.message) || e));
            }
        });
        stRefresh();
        document.getElementById('st-cancel').addEventListener('click', () => {
            document.querySelectorAll('#pane-set [data-def]').forEach(el => { el.value = el.dataset.def; });
            if (SOSD) { SOSD = null; renderSos(PF.socials || []); }
            stCount(); stRefresh(); showToast('Perubahan dibatalkan');
        });
        document.getElementById('st-photo').addEventListener('click', () => document.getElementById('st-file').click());
        document.getElementById('st-file').addEventListener('change', e => {
            const file = e.target.files[0]; if (!file) return;
            const img = new Image(), r = new FileReader();
            r.onload = () => {
                img.onload = () => {
                    const c = document.createElement('canvas'), z = Math.min(1, 256 / Math.max(img.width, img.height));
                    c.width = Math.round(img.width * z); c.height = Math.round(img.height * z);
                    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                    const url = c.toDataURL('image/jpeg', 0.85); setAvatar(url);
                    if (DB && me) DB.from('mitra_profiles').update({ avatar_url: url }).eq('id', me.id).then(({ error }) => showToast(error ? 'Gagal menyimpan foto: ' + error.message : 'Foto profil disimpan'));
                    else showToast('Foto profil diperbarui');
                }; img.src = r.result;
            };
            r.readAsDataURL(file); e.target.value = '';
        });
        document.getElementById('st-public').addEventListener('click', () => copyText(REF_BASE + SLUG, 'Tautan profil publik disalin'));
        document.getElementById('st-addsos').addEventListener('click', addSos);
        document.getElementById('st-sinkron').addEventListener('click', e => { e.preventDefault(); showToast(DB ? 'Jumlah pengikut diisi manual: hapus lalu hubungkan ulang akun untuk memperbarui' : 'Statistik followers disinkronkan'); });
        document.getElementById('st-2fa').addEventListener('click', e => { e.preventDefault(); toggle2fa(); });
        document.getElementById('st-outall').addEventListener('click', () => { if (!DB) return showToast('Semua perangkat lain dikeluarkan'); DB.auth.signOut({ scope: 'others' }).then(({ error }) => showToast(error ? error.message : 'Semua perangkat lain dikeluarkan')); });
        document.querySelectorAll('#pane-set .st-ni input').forEach(c => c.addEventListener('change', () => {
            if (!DB || !me) return showToast(c.dataset.n + (c.checked ? ' diaktifkan' : ' dimatikan'));
            const pr = { ...(PF.prefs || {}), notif: { ...((PF.prefs || {}).notif || {}), [c.dataset.n]: c.checked } };
            DB.from('mitra_profiles').update({ prefs: pr }).eq('id', me.id).then(({ error }) => {
                if (error) { c.checked = !c.checked; return showToast('Gagal menyimpan: ' + error.message); }
                PF.prefs = pr; showToast(c.dataset.n + (c.checked ? ' diaktifkan' : ' dimatikan'));
            });
        }));
        document.getElementById('st-pwgo').addEventListener('click', () => {
            const a = document.getElementById('st-p0').value, b = document.getElementById('st-p1').value, c = document.getElementById('st-p2').value;
            if (!a) return showToast('Masukkan kata sandi saat ini');
            if (b.length < 8) return showToast('Kata sandi baru minimal 8 karakter');
            if (b !== c) return showToast('Konfirmasi sandi tidak cocok');
            if (DB && me) {
                DB.auth.signInWithPassword({ email: me.email, password: a }).then(({ error }) => {
                    if (error) return showToast('Kata sandi saat ini salah');
                    DB.auth.updateUser({ password: b }).then(({ error: e2 }) => {
                        if (e2) return showToast(e2.message);
                        ['st-p0', 'st-p1', 'st-p2'].forEach(id => { document.getElementById(id).value = ''; });
                        showToast('Kata sandi diperbarui');
                    });
                });
                return;
            }
            ['st-p1', 'st-p2'].forEach(id => { document.getElementById(id).value = ''; });
            showToast('Kata sandi diperbarui');
        });

        document.querySelectorAll("[data-goto-wd]").forEach(b => b.addEventListener("click", () => showPane("wd")));

        /* ===== DATA DARI SUPABASE ===== */
        let me = null;
        const eh = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const SRC = { tiktok: 'TikTok Bio', ig: 'IG Story', wa: 'Grup WA', x: 'X Thread' };
        const STL = { done: 'Selesai', work: 'Dikerjakan', bad: 'Dibatalkan' };
        const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const p2 = x => String(x).padStart(2, '0');
        function fmtWaktu(iso) {
            const d = new Date(iso), t = p2(d.getHours()) + ':' + p2(d.getMinutes()) + ' WIB', n = new Date();
            const hari = d.toDateString() === n.toDateString() ? 'Hari ini' : p2(d.getDate()) + ' ' + MON[d.getMonth()];
            return [hari, t];
        }
        function hsTr(x) {
            const [hari, jam] = fmtWaktu(x.created_at), stl = STL[x.status] || x.status, srcl = SRC[x.src] || x.src || '-';
            const ini = (x.student_name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
            const tr = document.createElement('tr');
            Object.assign(tr.dataset, {
                ts: x.created_at, st: x.status, src: x.src || '', id: x.order_code, time: hari + ' ' + jam, name: x.student_name, level: x.level, job: x.job, detail: x.detail, val: x.amount, srcl, stl,
                q: [x.order_code, x.student_name, x.job, x.level].join(' ').toLowerCase()
            });
            tr.innerHTML = '<td><div class="hs-id"><b>' + eh(x.order_code) + '</b></div></td>' +
                '<td><div class="hs-tm"><b>' + hari + '</b><small>' + jam + '</small></div></td>' +
                '<td><div class="hs-stu"><span class="hs-av">' + eh(ini) + '</span><div><b>' + eh(x.student_name) + '</b><small>' + eh(x.level) + '</small></div></div></td>' +
                '<td><div class="hs-job"><b>' + eh(x.job) + '</b><small>' + eh(x.detail) + '</small></div></td>' +
                '<td class="n"><span class="hs-val">Rp ' + wdFmt(x.amount) + '</span></td>' +
                '<td><span class="hs-src">' + eh(srcl) + '</span></td>' +
                '<td class="stc"><span class="hs-st ' + eh(x.status) + '">' + eh(stl) + '</span></td>';
            return tr;
        }
        function wdTr(x) {
            const d = new Date(x.created_at), date = p2(d.getDate()) + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(), time = p2(d.getHours()) + ':' + p2(d.getMinutes()) + ' WIB';
            const bca = /bca/i.test(x.channel), short = bca ? 'BCA' : String(x.channel).replace(' Indonesia', ''), ok = x.status === 'Sukses Selesai';
            const tr = document.createElement('tr');
            Object.assign(tr.dataset, { id: x.code, date, time, ch: short + ' ' + x.account_mask, val: x.amount, fee: x.fee, st: x.status });
            tr.innerHTML = '<td><span class="wd-id">#' + eh(x.code) + '</span></td><td class="wd-dt">' + date + '<small>' + time + '</small></td>' +
                '<td><div class="wd-cn"><i' + (bca ? '' : ' class="g"') + '>' + short[0] + '</i><div><b>' + short + '</b><small>' + eh(x.account_mask) + '</small></div></div></td>' +
                '<td class="wd-nom">Rp<br>' + wdFmt(x.amount) + '</td><td class="wd-fee">Rp ' + wdFmt(x.fee) + '</td>' +
                '<td><span class="wd-ok"' + (ok ? '' : ' style="background:#fef3c7;color:#92400e"') + '>' + eh(x.status) + '</span></td>' +
                '<td><button type="button" class="wd-rc">' + (ok ? 'Unduh Resi' : 'Menunggu') + '</button></td>';
            tr.querySelector('.wd-rc').addEventListener('click', () => ok ? wdResi(x) : showToast('Resi tersedia setelah penarikan selesai'));
            return tr;
        }
        async function loadAll() {
            if (!DB) return;
            const { data: { user } } = await DB.auth.getUser();
            if (!user) return;
            me = user;
            const [pf, tx, wd, rf, bal, ch, as, gd, kk] = await Promise.all([
                DB.from('mitra_profiles').select('*').eq('id', user.id).maybeSingle(),
                DB.from('mitra_transactions').select('*').order('created_at', { ascending: false }),
                DB.from('mitra_withdrawals').select('*').order('created_at', { ascending: false }),
                DB.from('mitra_referral_links').select('*').order('revenue', { ascending: false }),
                DB.rpc('mitra_get_balance'),
                DB.from('mitra_payout_channels').select('*').order('created_at'),
                DB.from('mitra_assets').select('*'),
                DB.from('mitra_guides').select('*').order('sort'),
                DB.from('kupon_komisi').select('*').order('dibuat', { ascending: false })]);
            let f = pf.data;
            if (!f) { const r = await DB.from('mitra_profiles').upsert({ id: user.id, email: user.email, full_name: user.email.split('@')[0] }).select().single(); f = r.data || {}; }
            [['st-name', f.full_name], ['st-user', f.username], ['st-email', f.email || user.email], ['st-wa', f.phone], ['st-bio', f.bio]].forEach(([id, v]) => {
                const el = document.getElementById(id); if (v != null) { el.value = v; el.dataset.def = v; }
            });
            if (f.created_at) document.getElementById('st-joined').textContent = new Date(f.created_at).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
            stRefresh();
            // Komisi 10% dari harga pesanan akun yang tertaut kupon mitra -> masuk Riwayat & total komisi
            const kkTx = r => ({
                created_at: r.dibuat, status: r.status, src: 'kupon', order_code: 'EDU-ORD-' + String(r.dibuat).slice(0, 7).replace('-', '') + '-' + String(r.pesanan_id).padStart(3, '0'),
                student_name: r.pelanggan ? 'Pelanggan ' + String(r.pelanggan).slice(0, 6) : 'Akun kupon', level: '-', job: r.layanan || 'Pesanan', detail: 'Komisi ' + r.persen + '% - ' + (r.judul || ''), amount: r.jumlah, commission: r.komisi
            });
            const txAll = [...(tx.data || []), ...((kk && kk.data) || []).map(kkTx)].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            stCount(); PF = f; TX = txAll; ASSETS = as.data || []; GUIDES = gd.data || [];
            SOSD = null; renderSos(f.socials || []); stRefresh(); mitraPing();
            if (ch.data) renderTiles(ch.data);
            wdSaldo = bal.data || 0; wdSaldoRender(); wdRender(); applyData(f, user);
            if (tx.data) { hsBody.replaceChildren(...txAll.map(hsTr)); hsRows = [...hsBody.querySelectorAll('tr[data-st]')]; hsApply(); }
            if (wd.data) { document.getElementById('wd-body').replaceChildren(...wd.data.map(wdTr)); wdApply(); }
            {
                const wdOk = (wd.data || []).filter(x => x.status === 'Sukses Selesai'), bind = (k, h) => document.querySelectorAll('[data-bind="' + k + '"]').forEach(e => { e.innerHTML = h; });
                bind('wd_paid', wdFmt(wdOk.reduce((a, x) => a + (Number(x.amount) || 0), 0))); bind('wd_cnt', wdOk.length);
                bind('wd_pend', wdFmt(txAll.filter(t => t.status === 'work').reduce((a, t) => a + (Number(t.commission) || 0), 0)));
            }
            if (rf.data && rf.data.length) {
                const slug = f.username || user.email.split('@')[0], base = REF_BASE + slug;
                document.getElementById('rf-tbody').innerHTML = rf.data.map(r => {
                    const conv = r.clicks ? (r.conversions / r.clicks * 100) : 0, link = base + '&src=' + r.src;
                    return '<tr data-rev="' + r.revenue + '" data-klik="' + r.clicks + '" data-conv="' + conv.toFixed(2) + '" data-link="' + eh(link) + '">' +
                        '<td><div class="rf-chan"><div class="i"></div><div><b>' + eh(SRC[r.src] || r.src) + '</b><span>' + eh(r.label || '') + '</span></div></div></td>' +
                        '<td><code>.../ref/' + eh(slug) + '?<br>src=' + eh(r.src) + '</code></td>' +
                        '<td class="n">' + wdFmt(r.clicks) + '</td><td class="n">' + r.conversions + '</td>' +
                        '<td><span class="rf-conv">' + conv.toFixed(2) + '%</span></td><td class="n rf-money">Rp' + wdFmt(r.revenue) + '</td>' +
                        '<td><div class="rf-act"><button class="rf-rowcopy" aria-label="Salin tautan"></button></div></td></tr>';
                }).join('');
                document.querySelectorAll('#view-dash .rf-rowcopy').forEach(b => b.addEventListener('click', () => copyText(b.closest('tr').dataset.link, 'Tautan disalin')));
            }
        }

        /* ===== FITUR TAMBAHAN (data asli) ===== */
        let PF = {}, TX = [], wdPage = 1;
        /* Sinyal "Aktif" ke Admin: kirim tiap 30 detik selama dashboard terbuka */
        const mitraPing = () => {
            if (!(DB && me) || !document.getElementById('view-dash').classList.contains('active')) return;
            Promise.resolve(DB.rpc('mitra_ping')).catch(() => { });
            Promise.resolve(DB.rpc('ping_aktif')).catch(() => { });
        };
        const mitraOffline = () => { if (DB && me) Promise.resolve(DB.rpc('mitra_offline')).catch(() => { }); };
        setInterval(mitraPing, 5000);
        window.addEventListener('pagehide', mitraOffline);
        const dl = (name, html) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
        function wdApply() {
            const rows = [...document.querySelectorAll('#wd-body tr')], f = wdFl[wdFilt];
            const m = rows.filter(r => !f || r.dataset.st === f), from = (wdPage - 1) * PS;
            rows.forEach(r => { r.hidden = true; }); m.slice(from, from + PS).forEach(r => { r.hidden = false; });
            pgRender(document.getElementById('wd-pg'), m.length, wdPage, p => { wdPage = p; wdApply(); });
            const em = document.getElementById('wd-empty'), ct = document.getElementById('wd-count');
            if (em) { em.style.display = m.length ? 'none' : 'block'; em.textContent = rows.length ? 'Tidak ada transaksi dengan status ini.' : 'Belum ada pencairan dana.'; }
            if (ct) ct.textContent = m.length ? 'Menampilkan ' + m.slice(from, from + PS).length + ' dari ' + m.length + ' transaksi pencairan komisi' : 'Belum ada transaksi pencairan';
        }
        function showInfo(title, rows) {
            const o = document.createElement('div');
            o.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px';
            o.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:24px;font-family:inherit;color:#0f172a"><h3 style="margin:0 0 14px">' + eh(title) + '</h3>' +
                rows.map(r => '<div style="display:flex;justify-content:space-between;gap:16px;padding:9px 0;border-bottom:1px solid #e2e8f0;font-size:13.5px"><span style="color:#475569">' + eh(r[0]) + '</span><b>' + eh(r[1]) + '</b></div>').join('') +
                '<button type="button" style="margin-top:18px;width:100%;height:42px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer">Tutup</button></div>';
            o.onclick = e => { if (e.target === o || e.target.tagName === 'BUTTON') o.remove(); };
            document.body.appendChild(o);
        }
        function komisiGuide() {
            if (!DB) return showToast('Hubungkan ke database dulu');
            const d = TX.filter(t => t.status === 'done'), nilai = d.reduce((a, t) => a + t.amount, 0), kom = d.reduce((a, t) => a + t.commission, 0);
            showInfo('Panduan Komisi', [
                ['Tier', PF.tier || '-'], ['Komisi terdaftar', PF.commission_rate != null ? PF.commission_rate + '%' : '-'],
                ['Komisi efektif (data transaksi)', nilai ? (kom / nilai * 100).toFixed(1) + '%' : '-'],
                ['Transaksi selesai', d.length], ['Total komisi', 'Rp ' + wdFmt(kom)],
                ['Penarikan minimal', 'Rp ' + wdFmt(wdMin)], ['Dana pending dilepas', 'maks. 72 jam']]);
        }
        function wdResi(x) {
            const d = new Date(x.created_at), row = (a, b) => '<tr><td style="color:#64748b">' + a + '</td><td><b>' + eh(b) + '</b></td></tr>';
            dl('resi-' + x.code + '.html', '<!doctype html><meta charset="utf-8"><title>Resi ' + eh(x.code) + '</title><body style="font-family:sans-serif;max-width:440px;margin:40px auto"><h2>Resi Penarikan EduService</h2><table cellpadding="7" style="width:100%">' +
                row('No. Penarikan', x.code) + row('Mitra', PF.full_name || me.email) + row('Tanggal', d.toLocaleString('id-ID')) + row('Saluran', x.channel) + row('Rekening', x.account_mask) +
                row('Nominal', 'Rp ' + wdFmt(x.amount)) + row('Biaya', 'Rp ' + wdFmt(x.fee)) + row('Diterima', 'Rp ' + wdFmt(x.amount - x.fee)) + row('Status', x.status) + '</table></body>');
            showToast('Resi diunduh');
        }
        let CHS = [];
        function renderTiles(list) {
            CHS = list || [];
            document.getElementById('wd-tiles').innerHTML = CHS.length ? CHS.map((c, i) => '<button type="button" class="wd-tile' + (i === 0 ? ' on' : '') + '" data-name="' + eh(c.name) + '" data-num="' + eh(c.account_no) + '"><span class="wd-lg' + (/bca/i.test(c.name) ? ' bca' : '') + '">' + eh(c.name[0].toUpperCase()) + '</span><span><span class="nm">' + eh(c.name) + '</span><span class="no" style="display:block">' + eh(c.account_no) + '</span><span class="an" style="display:block">A/N ' + eh((c.holder || '').toUpperCase()) + '</span></span></button>').join('')
                : '<div style="padding:14px;color:#64748b;font-size:13.5px">Belum ada saluran penerima. Tambahkan bank atau e-wallet lewat tombol di kanan.</div>';
            document.getElementById('wd-chlist').innerHTML = CHS.length ? CHS.map((c, i) => '<div class="wd-ch"><div class="ic" style="font-weight:800">' + eh(c.name[0].toUpperCase()) + '</div><div class="tx"><span class="tg' + (i ? ' sc' : '') + '">' + (i ? 'Sekunder' : 'Utama') + '</span><h3>' + eh(c.name) + '</h3><div class="no">' + eh(c.account_no) + '</div><div class="an">Atas Nama: <b>' + eh(c.holder || '-') + '</b></div><div class="wd-chact"><button type="button" data-ch-edit="' + i + '">Edit</button><button type="button" class="del" data-ch-del="' + i + '">Hapus</button></div></div></div>').join('')
                : '<div style="padding:14px 0;color:#64748b;font-size:13px">Belum ada saluran terdaftar.</div>';
            document.getElementById('wd-chcount').textContent = CHS.length + ' Aktif';
        }
        document.getElementById('wd-chlist').addEventListener('click', e => {
            const ed = e.target.closest('[data-ch-edit]'), dl = e.target.closest('[data-ch-del]');
            if (ed) chForm(CHS[+ed.dataset.chEdit]); else if (dl) chDelete(CHS[+dl.dataset.chDel]);
        });
        async function chDelete(c) {
            if (!c || !DB || !me) return;
            if (!confirm('Hapus saluran ' + c.name + ' (' + c.account_no + ')?')) return;
            const { data, error } = await DB.from('mitra_payout_channels').delete().eq('user_id', me.id).eq('name', c.name).eq('account_no', c.account_no).select();
            if (error || !(data && data.length)) return showToast('Gagal menghapus: ' + (error ? error.message : 'tidak diizinkan (cek kebijakan RLS)'));
            showToast('Saluran dihapus'); loadAll();
        }
        function chForm(c) {
            if (!DB || !me) return showToast('Login ke database dulu');
            const o = document.createElement('div');
            o.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px';
            const inp = (id, lb, v, ph) => '<label style="display:block;margin-top:12px;font-size:12.5px;color:#475569">' + lb + '<input id="' + id + '" value="' + eh(v || '') + '" placeholder="' + ph + '" style="display:block;width:100%;margin-top:5px;height:42px;border:1px solid #cbd5e1;border-radius:10px;padding:0 12px;font:inherit;color:#0f172a;box-sizing:border-box"></label>';
            o.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:420px;width:100%;padding:24px;font-family:inherit;color:#0f172a"><h3 style="margin:0">' + (c ? 'Edit Saluran Penerima' : 'Tambah Saluran Baru') + '</h3>' +
                inp('chf-n', 'Nama bank / e-wallet', c && c.name, 'Contoh: BCA, DANA, GoPay') + inp('chf-a', 'Nomor rekening / HP', c && c.account_no, 'Contoh: 8420-9912-33') + inp('chf-h', 'Atas nama', c && c.holder, 'Sesuai KTP / kartu mahasiswa') +
                '<div style="display:flex;gap:10px;margin-top:20px"><button type="button" data-x="0" style="flex:1;height:42px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font-weight:700;cursor:pointer">Batal</button><button type="button" data-x="1" style="flex:1;height:42px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer">Simpan</button></div></div>';
            o.onclick = async e => {
                const x = e.target.dataset && e.target.dataset.x;
                if (e.target === o || x === '0') return o.remove();
                if (x !== '1') return;
                const name = o.querySelector('#chf-n').value.trim(), no = o.querySelector('#chf-a').value.trim(), holder = o.querySelector('#chf-h').value.trim();
                if (!name || !no || !holder) return showToast('Lengkapi semua kolom');
                e.target.disabled = true;
                let error = null;
                if (c) {
                    const r = await DB.from('mitra_payout_channels').update({ name, account_no: no, holder }).eq('user_id', me.id).eq('name', c.name).eq('account_no', c.account_no).select();
                    error = r.error || (r.data && r.data.length ? null : { message: 'tidak diizinkan (cek kebijakan RLS)' });
                } else error = (await DB.from('mitra_payout_channels').insert({ user_id: me.id, name, account_no: no, holder })).error;
                if (error) { e.target.disabled = false; return showToast('Gagal menyimpan: ' + error.message); }
                o.remove(); showToast(c ? 'Saluran diperbarui' : 'Saluran ditambahkan'); loadAll();
            };
            document.body.appendChild(o);
        }
        document.getElementById('wd-tiles').addEventListener('click', e => {
            const t = e.target.closest('.wd-tile'); if (!t) return;
            document.querySelectorAll('#wd-tiles .wd-tile').forEach(x => x.classList.remove('on')); t.classList.add('on');
        });
        function addChannel() { chForm(null); }
        const SOSBG = { tiktok: '#1f2937', instagram: 'linear-gradient(135deg,#5b51d8,#8a3ab9 55%,#e1306c)', youtube: '#ffd9d6', x: '#111827' };
        function renderSos(list) {
            const el = document.querySelector('#pane-set .st-tiles'); if (!el) return;
            el.innerHTML = list.length ? list.map((x, i) => {
                const k = String(x.platform).toLowerCase().split(' ')[0];
                return '<div class="st-tile"><i class="st-dot"></i><div class="st-th"><span class="st-pi" style="background:' + (SOSBG[k] || '#cbd5e1') + '"></span><div><b>' + eh(x.platform) + '</b><small>' + eh(x.handle) + '</small></div></div><div class="st-tl">TOTAL<br>AUDIENS</div><div class="st-tv">' + eh(x.followers || '-') + '</div><span class="st-tc">Terhubung</span><button type="button" data-sos="' + i + '" style="margin-top:8px;border:0;background:none;color:#b91c1c;font-size:12px;cursor:pointer">Hapus</button></div>';
            }).join('')
                : '<div style="padding:14px;color:#64748b;font-size:13px">Belum ada akun tertaut.</div>';
            el.onclick = e => { const b = e.target.closest('[data-sos]'); if (b) saveSos(sosCur().filter((_, i) => i !== +b.dataset.sos)); };
        }
        async function saveSos(list) {
            /* hanya mengubah draf; tersimpan saat klik 'Simpan Perubahan Profil' */
            SOSD = list; renderSos(list); stRefresh();
        }
        function addSos() {
            if (!DB || !me) return showToast('Login ke database dulu');
            const platform = prompt('Platform (TikTok, Instagram, YouTube, X):'); if (!platform) return;
            const handle = prompt('Username / handle akun:'); if (!handle) return;
            const followers = prompt('Jumlah pengikut (contoh: 12.5K). Boleh dikosongkan:') || '';
            saveSos([...sosCur(), { platform: platform.trim(), handle: handle.trim(), followers: followers.trim() }]);
        }
        async function mfaGate() {
            const { data } = await DB.auth.mfa.getAuthenticatorAssuranceLevel();
            if (data && data.nextLevel === 'aal2' && data.currentLevel !== 'aal2') {
                const code = prompt('Masukkan kode 6 digit dari aplikasi authenticator:');
                const { data: fl } = await DB.auth.mfa.listFactors(), f = fl && fl.totp && fl.totp[0];
                const r = code && f ? await DB.auth.mfa.challengeAndVerify({ factorId: f.id, code: code.trim() }) : { error: 1 };
                if (r.error) { await DB.auth.signOut(); return false; }
            }
            return true;
        }
        async function toggle2fa() {
            if (!DB || !me) return showToast('Login ke database dulu');
            const { data: fl } = await DB.auth.mfa.listFactors(), act = (fl.totp || [])[0];
            if (act) {
                if (!confirm('2FA sedang aktif. Nonaktifkan?')) return;
                const { error } = await DB.auth.mfa.unenroll({ factorId: act.id });
                return showToast(error ? error.message : '2FA dinonaktifkan');
            }
            for (const f of (fl.all || []).filter(x => x.status === 'unverified')) await DB.auth.mfa.unenroll({ factorId: f.id });
            const { data, error } = await DB.auth.mfa.enroll({ factorType: 'totp' });
            if (error) return showToast(error.message);
            const code = prompt('Di aplikasi authenticator (Google Authenticator, dll) pilih "Masukkan kunci setup", isi kunci ini:\n\n' + data.totp.secret + '\n\nLalu ketik kode 6 digit yang muncul:');
            if (!code) { await DB.auth.mfa.unenroll({ factorId: data.id }); return; }
            const r = await DB.auth.mfa.challengeAndVerify({ factorId: data.id, code: code.trim() });
            showToast(r.error ? 'Kode salah, ulangi dari awal' : '2FA aktif');
        }

        /* ===== DATA ASLI UNTUK BERANDA, STATISTIK, DAN NAMA ===== */

        let GUIDES = [], GICON = null;
        function setAvatar(url) {
            document.querySelectorAll('#view-dash img.st-av, #view-dash img.st-av-sm').forEach(i => { i.src = url; });
            document.querySelectorAll('#view-dash .avatar').forEach(a => { a.style.backgroundImage = 'url(' + url + ')'; a.style.backgroundSize = 'cover'; a.style.backgroundPosition = 'center'; a.style.color = 'transparent'; });
        }
        function renderGuides(coupon, slug) {
            const box = document.querySelector('.rf-form'); if (!box || !GUIDES.length) return;
            if (!GICON) GICON = [...box.querySelectorAll('.rf-f')].map(a => ({ ic: a.querySelector('.ic') ? a.querySelector('.ic').innerHTML : '', ft: a.querySelector('.ft svg') ? a.querySelector('.ft svg').outerHTML : '' }));
            const fill = t => eh(t).replace(/\{coupon\}/g, coupon).replace(/\{slug\}/g, slug).replace(/\*(.+?)\*/g, '<i>$1</i>');
            box.innerHTML = GUIDES.map((g, i) => {
                const k = GICON[i % Math.max(GICON.length, 1)] || { ic: '', ft: '' };
                return '<article class="rf-f"><div class="ic">' + k.ic + '</div><div class="eb">' + eh(g.eyebrow) + '</div><h3>' + eh(g.title) + '</h3><p>' + fill(g.body) + '</p><div class="ft">' + k.ft + eh(g.footnote || '') + '</div></article>';
            }).join('');
        }
        const ORIG = new WeakMap(); let ACT_ICON = null;
        function applyData(f, user) {
            const uname = f.username || user.email.split('@')[0], name = f.full_name || uname; SLUG = uname;
            const ini = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(), coupon = f.coupon_code || uname.toUpperCase();
            const sum = (a, k) => a.reduce((t, x) => t + x[k], 0), done = TX.filter(t => t.status === 'done'), work = TX.filter(t => t.status === 'work');
            const week = Date.now() - 7 * 864e5, recent = TX.filter(t => new Date(t.created_at) > week);
            const students = new Set(TX.map(t => t.student_name)).size, rate = f.commission_rate;
            const tf = str => {
                str = str.replace(/https:\/\/eduservice\.id\/ref\/celialia\?/g, REF_BASE + uname + '&').replace(/https:\/\/eduservice\.id\/ref\/celialia/g, REF_BASE + uname)
                    .replace(/celia lia/g, name).replace(/@celialia/g, '@' + uname).replace(/CELIABELAJAR/g, coupon).replace(/celialia/g, uname)

                    .replace('Profit Celia', 'Profit ' + name.split(' ')[0].replace(/^./, c => c.toUpperCase()))
                    .replace('+24 siswa baru', '+' + new Set(recent.map(t => t.student_name)).size + ' siswa baru')
                    .replace('+18.4% minggu ini', '+' + recent.filter(t => t.status === 'done').length + ' minggu ini');
                if (f.tier) str = str.replace(/Tier Gold/g, 'Tier ' + f.tier);
                if (rate != null) str = str.replace(/\b(15|18)%/g, rate + '%');
                return str;
            };
            const w = document.createTreeWalker(document.getElementById('view-dash'), NodeFilter.SHOW_TEXT);
            for (let n; (n = w.nextNode());) {
                if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.tagName)) continue;
                const o = ORIG.has(n) ? ORIG.get(n) : n.nodeValue; ORIG.set(n, o);
                const t = o.trim(), v = t === 'CL' ? o.replace('CL', ini) : (t === '42' && n.parentNode.classList.contains('hs-b2')) ? o.replace('42', work.length) : tf(o);
                if (v !== n.nodeValue) n.nodeValue = v;
            }
            document.querySelectorAll('#view-dash [data-svlink], #view-dash [data-link]').forEach(el => ['data-svlink', 'data-link'].forEach(a => {
                if (!el.hasAttribute(a)) return;
                const m = ORIG.get(el) || {}; if (!(a in m)) m[a] = el.getAttribute(a); ORIG.set(el, m); el.setAttribute(a, tf(m[a]));
            }));
            const B = (k, h) => document.querySelectorAll('[data-bind="' + k + '"]').forEach(e => { e.innerHTML = h; });
            B('kom_total', 'Rp<br>' + wdFmt(sum(done, 'commission'))); B('siswa', students + ' Pelajar');
            B('hs_saldo', 'Rp<br>' + wdFmt(wdSaldo)); B('hs_pend', 'Rp<br>' + wdFmt(sum(work, 'commission')));
            B('hs_avg', 'Rp ' + wdFmt(done.length ? Math.round(sum(done, 'commission') / done.length) : 0) + '<small>/ order</small>');
            // Total transaksi tercatat + omzet rujukan (pesanan batal tidak dihitung ke omzet)
            const nAmt = t => Number(t.amount) || 0, prevWeek = TX.filter(t => { const d = new Date(t.created_at); return d <= week && d > week - 7 * 864e5; }).length;
            B('hs_total', TX.length + '<small>Pesanan</small>');
            B('hs_omzet', 'Rp ' + wdFmt(TX.filter(t => t.status !== 'bad').reduce((a, t) => a + nAmt(t), 0)) + '<br>omzet rujukan');
            B('hs_growth', prevWeek ? (recent.length >= prevWeek ? '+' : '') + Math.round((recent.length - prevWeek) / prevWeek * 100) + '%' : '+' + recent.length + ' baru');
            B('hs_rate', 'Komisi Kupon<br>' + KOMISI_PERSEN + '% dari harga');
            const kdone = TX.filter(t => t.src === 'kupon' && t.status === 'done');
            B('rf_klaim', kdone.length); B('rf_profit', 'Rp' + wdFmt(sum(kdone, 'commission')));
            const list = document.querySelector('#pane-home .tx-list');
            if (list) {
                if (ACT_ICON === null) { const ic = list.querySelector('.tx-ico'); ACT_ICON = ic ? ic.innerHTML : ''; }
                list.innerHTML = TX.slice(0, 5).map(x => {
                    const [hari, jam] = fmtWaktu(x.created_at), ok = x.status === 'done';
                    return '<div class="tx"><div class="tx-ico ico-teal">' + ACT_ICON + '</div><div class="tx-info"><b>' + eh(x.job) + ' <em>(' + eh(x.order_code) + ')</em></b><p>' +
                        eh(x.student_name) + ' • Siswa ' + eh(x.level) + ' • ' + hari + ', ' + jam + '</p></div><div class="tx-right"><span class="badge ' + eh(x.status) + '">' + (STL[x.status] || x.status) +
                        '</span><div class="tx-amt ' + (ok ? 'in' : '') + '"><b>' + (ok ? '+' : '') + 'Rp ' + wdFmt(x.commission) + '</b><span>' + (ok ? 'Masuk Saldo' : 'Belum masuk') + '</span></div></div></div>';
                }).join('') || '<div style="padding:22px;color:#64748b">Belum ada transaksi.</div>';
            }
            if (f.avatar_url) setAvatar(f.avatar_url);
            const pr = f.prefs || {}, nl = pr.notif || {};
            document.querySelectorAll('#pane-set .st-ni input').forEach(c => { if (c.dataset.n in nl) c.checked = !!nl[c.dataset.n]; });
            if (pr.niche) { const nc = document.getElementById('st-niche'); nc.value = pr.niche; nc.dataset.def = pr.niche; }
            renderGuides(coupon, uname);
            rfBuild();
        }
        if (DB) DB.auth.getSession().then(async ({ data }) => { if (data.session && await mfaGate()) { showView('dash'); loadAll(); } });

