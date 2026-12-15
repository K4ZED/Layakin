'use strict';

const REF_DATE = '2026-12-15';
const MONTHS_2026 = Array.from({ length: 12 }, (_, i) => '2026-' + String(i + 1).padStart(2, '0'));
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const FEATURE_NAMES = ['role_mitra', 'umur_bisnis', 'gagal_bayar', 'log_upload', 'skor', 'bulan_daftar'];

const FACTOR_META = {
  log_upload: {
    label: 'Frekuensi upload mutasi',
    desc: 'Semakin sering pelanggan mengunggah mutasi rekening, semakin kecil kecenderungan churn.'
  },
  bulan_daftar: {
    label: 'Bulan daftar lebih baru',
    desc: 'Pelanggan yang daftar belakangan (mis. Q4) belum lama berjalan sehingga belum banyak yang tercatat churn.'
  },
  umur_bisnis: {
    label: 'Usia bisnis (tahun)',
    desc: 'Usaha yang lebih lama berdiri cenderung sedikit lebih stabil dalam melanjutkan langganan.'
  },
  role_mitra: {
    label: 'Peran Mitra (vs UMKM)',
    desc: 'Setelah faktor lain dikontrol, peran mitra punya koefisien positif tipis, meski churn rate mentahnya lebih rendah (13,3% vs 29,8%).'
  },
  gagal_bayar: {
    label: 'Riwayat gagal bayar',
    desc: 'Semakin sering mengalami pembayaran gagal, semakin tinggi kecenderungan pelanggan berhenti.'
  },
  skor: {
    label: 'Skor finansial rata-rata',
    desc: 'Skor finansial yang lebih tinggi sedikit berkorelasi dengan retensi yang lebih baik.'
  }
};

const FALLBACK_PAYLOAD = {"rows":[{"id":"USR0001","n":"Lamda Falo","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q4","b":"2026-10","tg":"2026-10-07","ub":1.0,"ln":2,"g":0,"up":4,"sk":56.8,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2027-01-07","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-10":0,"2026-12":49000}},{"id":"USR0002","n":"Nuran Suad","r":"umkm","k":"Fashion","p":"Banten","q":"Q1","b":"2026-01","tg":"2026-01-04","ub":0.0,"ln":1,"g":0,"up":1,"sk":65.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"QRIS","end":"2026-01-18","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-01":0}},{"id":"USR0003","n":"Riky Indra","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q1","b":"2026-01","tg":"2026-01-23","ub":null,"ln":3,"g":0,"up":47,"sk":64.5,"rev":3000000.0,"pl":"Premium Mitra","mt":"QRIS","end":"2026-04-07","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-01":0,"2026-02":1500000,"2026-03":1500000}},{"id":"USR0004","n":"Rudy Zawan","r":"umkm","k":"Agribisnis","p":"DKI Jakarta","q":"Q3","b":"2026-07","tg":"2026-07-05","ub":0.0,"ln":2,"g":0,"up":10,"sk":65.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-15","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-07":0,"2026-11":49000}},{"id":"USR0005","n":"Beela Miana","r":"umkm","k":"Ritel","p":"DI Yogyakarta","q":"Q4","b":"2026-11","tg":"2026-11-28","ub":0.0,"ln":2,"g":0,"up":3,"sk":72.7,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2027-01-11","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-11":0,"2026-12":49000}},{"id":"USR0006","n":"Seni Noda","r":"umkm","k":"Ritel","p":"Kalimantan Timur","q":"Q1","b":"2026-01","tg":"2026-01-29","ub":0.0,"ln":5,"g":1,"up":10,"sk":68.5,"rev":196000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-12-23","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-01":0,"2026-06":49000,"2026-07":49000,"2026-10":49000,"2026-11":49000}},{"id":"USR0007","n":"Gilo Edi","r":"umkm","k":"Agribisnis","p":"Sumatera Utara","q":"Q4","b":"2026-10","tg":"2026-10-15","ub":0.0,"ln":2,"g":0,"up":3,"sk":62.3,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-08","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-10":0,"2026-12":49000}},{"id":"USR0008","n":"Dito Akdan","r":"umkm","k":"Agribisnis","p":"DKI Jakarta","q":"Q3","b":"2026-08","tg":"2026-08-05","ub":1.0,"ln":2,"g":0,"up":5,"sk":69.4,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-09","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-08":0,"2026-12":49000}},{"id":"USR0009","n":"Sumardi Feul","r":"umkm","k":"Ritel","p":"Sulawesi Utara","q":"Q3","b":"2026-08","tg":"2026-08-21","ub":1.0,"ln":2,"g":0,"up":3,"sk":57.0,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-25","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-08":0,"2026-11":49000}},{"id":"USR0010","n":"Priyo Buni","r":"umkm","k":"Kecantikan&Perawatan","p":"Jawa Barat","q":"Q4","b":"2026-10","tg":"2026-10-04","ub":0.0,"ln":2,"g":0,"up":10,"sk":63.2,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-12-21","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-10":0,"2026-11":49000}},{"id":"USR0011","n":"Abita Miva","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q2","b":"2026-06","tg":"2026-06-07","ub":null,"ln":1,"g":0,"up":6,"sk":81.2,"rev":1500000.0,"pl":"Premium Mitra","mt":"Virtual Account","end":"2026-12-21","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-11":1500000}},{"id":"USR0012","n":"Galih Prabowo","r":"umkm","k":"Pendidikan","p":"Jawa Barat","q":"Q1","b":"2026-02","tg":"2026-02-05","ub":1.0,"ln":2,"g":0,"up":5,"sk":53.2,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-07-08","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-02":0,"2026-06":49000}},{"id":"USR0013","n":"Lyura Ryara","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q2","b":"2026-04","tg":"2026-04-13","ub":null,"ln":6,"g":3,"up":55,"sk":62.3,"rev":9000000.0,"pl":"Premium Mitra","mt":"Transfer Bank","end":"2026-12-05","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-06":1500000,"2026-07":1500000,"2026-08":1500000,"2026-09":1500000,"2026-10":1500000,"2026-11":1500000}},{"id":"USR0014","n":"Amara Faara","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q2","b":"2026-05","tg":"2026-05-07","ub":null,"ln":8,"g":2,"up":91,"sk":65.3,"rev":10500000.0,"pl":"Premium Mitra","mt":"QRIS","end":"2026-12-17","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-05":1500000,"2026-06":1500000,"2026-07":1500000,"2026-08":1500000,"2026-09":1500000,"2026-10":1500000,"2026-11":1500000}},{"id":"USR0015","n":"Lulu Qupa","r":"umkm","k":"Ritel","p":"Banten","q":"Q4","b":"2026-11","tg":"2026-11-20","ub":0.0,"ln":2,"g":0,"up":4,"sk":62.2,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-03","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-11":0,"2026-12":49000}},{"id":"USR0016","n":"Nazar Pasha","r":"umkm","k":"Ritel","p":"DKI Jakarta","q":"Q3","b":"2026-07","tg":"2026-07-28","ub":1.0,"ln":2,"g":0,"up":2,"sk":69.5,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-28","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-07":0,"2026-11":49000}},{"id":"USR0017","n":"Tarmin Fini","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q2","b":"2026-04","tg":"2026-04-09","ub":null,"ln":9,"g":1,"up":129,"sk":66.0,"rev":12000000.0,"pl":"Premium Mitra","mt":"QRIS","end":"2026-12-19","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-04":1500000,"2026-05":1500000,"2026-06":1500000,"2026-07":1500000,"2026-08":1500000,"2026-09":1500000,"2026-10":1500000,"2026-11":1500000}},{"id":"USR0018","n":"Neha Flita","r":"umkm","k":"Kuliner","p":"DI Yogyakarta","q":"Q1","b":"2026-02","tg":"2026-02-08","ub":1.0,"ln":1,"g":0,"up":1,"sk":74.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2027-01-07","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-12":49000}},{"id":"USR0019","n":"Zadi Sedan","r":"umkm","k":"Jasa&Layanan","p":"DKI Jakarta","q":"Q2","b":"2026-04","tg":"2026-04-20","ub":0.0,"ln":2,"g":0,"up":3,"sk":44.7,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-07-25","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-04":0,"2026-06":49000}},{"id":"USR0020","n":"Rixa Kisa","r":"umkm","k":"Agribisnis","p":"DKI Jakarta","q":"Q4","b":"2026-10","tg":"2026-10-12","ub":1.0,"ln":2,"g":0,"up":6,"sk":66.8,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-13","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-10":0,"2026-12":49000}},{"id":"USR0021","n":"Veiq Salo","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q3","b":"2026-09","tg":"2026-09-29","ub":1.0,"ln":2,"g":0,"up":3,"sk":69.5,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-12-31","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-09":0,"2026-12":49000}},{"id":"USR0022","n":"Roka Vina","r":"umkm","k":"Agribisnis","p":"Bali","q":"Q3","b":"2026-08","tg":"2026-08-03","ub":0.0,"ln":2,"g":0,"up":3,"sk":66.3,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-11-24","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-08":0,"2026-10":49000}},{"id":"USR0023","n":"Richard Nitan","r":"umkm","k":"Ritel","p":"Jawa Tengah","q":"Q1","b":"2026-02","tg":"2026-02-07","ub":0.0,"ln":4,"g":0,"up":9,"sk":74.0,"rev":147000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-18","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-02":0,"2026-05":49000,"2026-09":49000,"2026-11":49000}},{"id":"USR0024","n":"Buid Yuam","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q1","b":"2026-03","tg":"2026-03-22","ub":null,"ln":10,"g":1,"up":123,"sk":64.8,"rev":13500000.0,"pl":"Premium Mitra","mt":"Transfer Bank","end":"2026-12-31","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-03":0,"2026-04":1500000,"2026-05":1500000,"2026-06":1500000,"2026-07":1500000,"2026-08":1500000,"2026-09":1500000,"2026-10":1500000,"2026-11":1500000,"2026-12":1500000}},{"id":"USR0025","n":"Naena Sifa","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q4","b":"2026-12","tg":"2026-12-06","ub":null,"ln":1,"g":0,"up":11,"sk":60.1,"rev":0.0,"pl":"Trial 14 Hari","mt":"Virtual Account","end":"2026-12-20","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-12":0}},{"id":"USR0026","n":"Ikhsan Anan","r":"umkm","k":"Agribisnis","p":"Lampung","q":"Q2","b":"2026-05","tg":"2026-05-25","ub":0.0,"ln":1,"g":0,"up":1,"sk":51.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"QRIS","end":"2026-06-08","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-05":0}},{"id":"USR0027","n":"Sakti Miki","r":"umkm","k":"Pendidikan","p":"Riau","q":"Q4","b":"2026-11","tg":"2026-11-23","ub":1.0,"ln":2,"g":0,"up":3,"sk":85.3,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-09","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-11":0,"2026-12":49000}},{"id":"USR0028","n":"Catur Sunan","r":"umkm","k":"Ritel","p":"Sulawesi Utara","q":"Q4","b":"2026-10","tg":"2026-10-10","ub":1.0,"ln":2,"g":0,"up":6,"sk":58.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-26","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-10":0,"2026-11":49000}},{"id":"USR0029","n":"Nyit Cesha","r":"umkm","k":"Pendidikan","p":"Jawa Tengah","q":"Q3","b":"2026-07","tg":"2026-07-28","ub":0.0,"ln":1,"g":0,"up":2,"sk":89.5,"rev":0.0,"pl":"Trial 14 Hari","mt":"QRIS","end":"2026-08-11","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-07":0}},{"id":"USR0030","n":"Saia Viit","r":"umkm","k":"Kuliner","p":"Jawa Barat","q":"Q1","b":"2026-02","tg":"2026-02-25","ub":0.0,"ln":3,"g":0,"up":10,"sk":66.6,"rev":98000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-17","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-02":0,"2026-08":49000,"2026-11":49000}},{"id":"USR0031","n":"Arlo Ichsan","r":"umkm","k":"Kecantikan&Perawatan","p":"Kalimantan Barat","q":"Q1","b":"2026-02","tg":"2026-02-05","ub":0.0,"ln":1,"g":0,"up":5,"sk":56.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"QRIS","end":"2026-02-19","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-02":0}},{"id":"USR0032","n":"Tito Butan","r":"umkm","k":"Ritel","p":"Jawa Timur","q":"Q2","b":"2026-05","tg":"2026-05-16","ub":1.0,"ln":1,"g":0,"up":1,"sk":59.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-06-15","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-05":49000}},{"id":"USR0033","n":"Bianca Erina","r":"umkm","k":"Kerajinan","p":"Lampung","q":"Q3","b":"2026-09","tg":"2026-09-24","ub":0.0,"ln":3,"g":0,"up":5,"sk":75.0,"rev":98000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-12-28","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-09":0,"2026-10":49000,"2026-11":49000}},{"id":"USR0034","n":"Ulura Faie","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q4","b":"2026-12","tg":"2026-12-08","ub":null,"ln":1,"g":0,"up":18,"sk":62.9,"rev":0.0,"pl":"Trial 14 Hari","mt":"QRIS","end":"2026-12-22","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-12":0}},{"id":"USR0035","n":"Niat Fisy","r":"umkm","k":"Agribisnis","p":"Riau","q":"Q3","b":"2026-07","tg":"2026-07-14","ub":1.0,"ln":1,"g":0,"up":4,"sk":78.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"Transfer Bank","end":"2026-07-28","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-07":0}},{"id":"USR0036","n":"Ezti Seit","r":"umkm","k":"Kuliner","p":"DKI Jakarta","q":"Q2","b":"2026-04","tg":"2026-04-20","ub":0.0,"ln":1,"g":0,"up":1,"sk":53.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"QRIS","end":"2026-05-04","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-04":0}},{"id":"USR0037","n":"Deno Fendi","r":"umkm","k":"Ritel","p":"Riau","q":"Q1","b":"2026-03","tg":"2026-03-17","ub":0.0,"ln":2,"g":0,"up":3,"sk":68.3,"rev":98000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-12-30","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-07":49000,"2026-11":49000}},{"id":"USR0038","n":"Nugroho Iyin","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q1","b":"2026-02","tg":"2026-02-24","ub":null,"ln":1,"g":0,"up":8,"sk":60.8,"rev":1500000.0,"pl":"Premium Mitra","mt":"Transfer Bank","end":"2026-12-30","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-11":1500000}},{"id":"USR0039","n":"Miur Rendy","r":"umkm","k":"Kuliner","p":"Jawa Barat","q":"Q1","b":"2026-03","tg":"2026-03-04","ub":0.0,"ln":5,"g":3,"up":11,"sk":75.5,"rev":196000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-04","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-03":0,"2026-05":49000,"2026-08":49000,"2026-11":49000,"2026-12":49000}},{"id":"USR0040","n":"Maia Issha","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q1","b":"2026-03","tg":"2026-03-23","ub":null,"ln":10,"g":0,"up":118,"sk":65.4,"rev":13500000.0,"pl":"Premium Mitra","mt":"Virtual Account","end":"2027-01-01","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-03":0,"2026-04":1500000,"2026-05":1500000,"2026-06":1500000,"2026-07":1500000,"2026-08":1500000,"2026-09":1500000,"2026-10":1500000,"2026-11":1500000,"2026-12":1500000}},{"id":"USR0041","n":"Meota Kawati","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q3","b":"2026-09","tg":"2026-09-24","ub":null,"ln":4,"g":0,"up":53,"sk":65.7,"rev":4500000.0,"pl":"Premium Mitra","mt":"Virtual Account","end":"2027-01-06","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-09":0,"2026-10":1500000,"2026-11":1500000,"2026-12":1500000}},{"id":"USR0042","n":"Geni Haat","r":"umkm","k":"Kerajinan","p":"Sumatera Selatan","q":"Q2","b":"2026-06","tg":"2026-06-13","ub":1.0,"ln":2,"g":0,"up":3,"sk":55.0,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2027-01-05","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-06":0,"2026-12":49000}},{"id":"USR0043","n":"Aryo Arwan","r":"umkm","k":"Jasa&Layanan","p":"DI Yogyakarta","q":"Q2","b":"2026-04","tg":"2026-04-16","ub":0.0,"ln":2,"g":0,"up":5,"sk":72.4,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-09-30","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-04":0,"2026-08":49000}},{"id":"USR0044","n":"Ilma Ezly","r":"umkm","k":"Kuliner","p":"Jawa Timur","q":"Q1","b":"2026-01","tg":"2026-01-15","ub":0.0,"ln":3,"g":0,"up":3,"sk":85.0,"rev":98000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-06-04","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-01":0,"2026-02":49000,"2026-05":49000}},{"id":"USR0045","n":"Okad Bayu","r":"umkm","k":"Ritel","p":"Lampung","q":"Q3","b":"2026-08","tg":"2026-08-25","ub":0.0,"ln":3,"g":1,"up":8,"sk":73.4,"rev":98000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-12-31","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-08":0,"2026-11":49000,"2026-12":49000}},{"id":"USR0046","n":"Naera Azla","r":"umkm","k":"Jasa&Layanan","p":"Jawa Barat","q":"Q2","b":"2026-05","tg":"2026-05-10","ub":0.0,"ln":1,"g":0,"up":3,"sk":74.3,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-21","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-11":49000}},{"id":"USR0047","n":"Nizar Affan","r":"umkm","k":"Jasa&Layanan","p":"DI Yogyakarta","q":"Q2","b":"2026-04","tg":"2026-04-13","ub":1.0,"ln":1,"g":0,"up":2,"sk":45.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-18","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-11":49000}},{"id":"USR0049","n":"Bima Grit","r":"umkm","k":"Ritel","p":"DKI Jakarta","q":"Q2","b":"2026-05","tg":"2026-05-05","ub":0.0,"ln":1,"g":0,"up":2,"sk":68.5,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-21","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-11":49000}},{"id":"USR0050","n":"Tily Prat","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q3","b":"2026-09","tg":"2026-09-08","ub":1.0,"ln":3,"g":0,"up":7,"sk":61.9,"rev":98000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2027-01-12","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-09":0,"2026-11":49000,"2026-12":49000}},{"id":"USR0051","n":"Luti Elsha","r":"umkm","k":"Kuliner","p":"Bali","q":"Q3","b":"2026-09","tg":"2026-09-05","ub":0.0,"ln":1,"g":0,"up":1,"sk":30.0,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-30","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-11":49000}},{"id":"USR0052","n":"Nato Rio","r":"umkm","k":"Ritel","p":"Jawa Timur","q":"Q2","b":"2026-06","tg":"2026-06-16","ub":0.0,"ln":2,"g":0,"up":2,"sk":40.5,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-18","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-06":0,"2026-11":49000}},{"id":"USR0053","n":"Nupa Auola","r":"umkm","k":"Fashion","p":"Jawa Barat","q":"Q4","b":"2026-10","tg":"2026-10-12","ub":1.0,"ln":2,"g":0,"up":2,"sk":66.5,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-12-18","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-10":0,"2026-11":49000}},{"id":"USR0054","n":"Wiis Hasan","r":"umkm","k":"Agribisnis","p":"Sumatera Selatan","q":"Q4","b":"2026-10","tg":"2026-10-11","ub":0.0,"ln":1,"g":0,"up":3,"sk":61.3,"rev":0.0,"pl":"Trial 14 Hari","mt":"QRIS","end":"2026-10-25","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-10":0}},{"id":"USR0055","n":"Fipa Inaya","r":"umkm","k":"Kecantikan&Perawatan","p":"DI Yogyakarta","q":"Q4","b":"2026-10","tg":"2026-10-02","ub":0.0,"ln":2,"g":0,"up":2,"sk":59.5,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-25","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-10":0,"2026-11":49000}},{"id":"USR0056","n":"Trie Ezie","r":"umkm","k":"Fashion","p":"Sumatera Utara","q":"Q1","b":"2026-01","tg":"2026-01-08","ub":1.0,"ln":3,"g":2,"up":4,"sk":47.8,"rev":98000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-11-01","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-01":0,"2026-08":49000,"2026-10":49000}},{"id":"USR0057","n":"Idana Keira","r":"umkm","k":"Ritel","p":"Kalimantan Selatan","q":"Q2","b":"2026-06","tg":"2026-06-24","ub":1.0,"ln":3,"g":1,"up":7,"sk":64.8,"rev":98000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-25","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-06":0,"2026-10":49000,"2026-11":49000}},{"id":"USR0058","n":"Trma Zhga","r":"umkm","k":"Ritel","p":"DKI Jakarta","q":"Q2","b":"2026-06","tg":"2026-06-05","ub":0.0,"ln":1,"g":0,"up":3,"sk":67.3,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-29","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-11":49000}},{"id":"USR0059","n":"Putri Biira","r":"umkm","k":"Kecantikan&Perawatan","p":"Kalimantan Timur","q":"Q1","b":"2026-02","tg":"2026-02-20","ub":1.0,"ln":1,"g":0,"up":1,"sk":77.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"Transfer Bank","end":"2026-03-06","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-02":0}},{"id":"USR0060","n":"Ruvi Krisna","r":"umkm","k":"Fashion","p":"DKI Jakarta","q":"Q2","b":"2026-05","tg":"2026-05-25","ub":1.0,"ln":1,"g":0,"up":6,"sk":64.8,"rev":0.0,"pl":"Trial 14 Hari","mt":"Virtual Account","end":"2026-06-08","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-05":0}},{"id":"USR0061","n":"Zaly Juira","r":"umkm","k":"Ritel","p":"Kalimantan Selatan","q":"Q1","b":"2026-03","tg":"2026-03-14","ub":0.0,"ln":4,"g":0,"up":13,"sk":69.8,"rev":147000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-27","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-03":0,"2026-05":49000,"2026-10":49000,"2026-11":49000}},{"id":"USR0062","n":"Janisa Auot","r":"umkm","k":"Fashion","p":"Jawa Tengah","q":"Q3","b":"2026-08","tg":"2026-08-10","ub":1.0,"ln":2,"g":0,"up":3,"sk":79.5,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2027-01-08","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-08":0,"2026-12":49000}},{"id":"USR0063","n":"Jaga Xady","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q2","b":"2026-05","tg":"2026-05-23","ub":0.0,"ln":3,"g":0,"up":8,"sk":66.6,"rev":98000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2027-01-02","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-05":0,"2026-11":49000,"2026-12":49000}},{"id":"USR0064","n":"Lua Meena","r":"umkm","k":"Kecantikan&Perawatan","p":"DKI Jakarta","q":"Q4","b":"2026-12","tg":"2026-12-06","ub":0.0,"ln":1,"g":0,"up":1,"sk":55.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"Transfer Bank","end":"2026-12-20","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-12":0}},{"id":"USR0065","n":"Alna Kiza","r":"umkm","k":"Ritel","p":"Jawa Timur","q":"Q3","b":"2026-07","tg":"2026-07-31","ub":1.0,"ln":2,"g":0,"up":6,"sk":73.5,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2027-01-01","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-07":0,"2026-12":49000}},{"id":"USR0066","n":"Arsy Marah","r":"umkm","k":"Otomotif","p":"Jawa Tengah","q":"Q4","b":"2026-11","tg":"2026-11-08","ub":0.0,"ln":1,"g":0,"up":1,"sk":64.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-30","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-11":49000}},{"id":"USR0067","n":"Kufi Rosid","r":"umkm","k":"Kuliner","p":"DKI Jakarta","q":"Q1","b":"2026-03","tg":"2026-03-20","ub":0.0,"ln":1,"g":1,"up":3,"sk":83.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"Transfer Bank","end":"2026-04-03","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-03":0}},{"id":"USR0068","n":"Inva Idha","r":"umkm","k":"Fashion","p":"Kalimantan Barat","q":"Q3","b":"2026-09","tg":"2026-09-18","ub":0.0,"ln":1,"g":0,"up":1,"sk":30.0,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2027-01-09","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-12":49000}},{"id":"USR0069","n":"Giri Irnaka","r":"umkm","k":"Otomotif","p":"Sulawesi Selatan","q":"Q4","b":"2026-10","tg":"2026-10-10","ub":1.0,"ln":2,"g":0,"up":3,"sk":81.3,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2027-01-03","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-10":0,"2026-12":49000}},{"id":"USR0070","n":"Paat Ilul","r":"umkm","k":"Kuliner","p":"Bali","q":"Q3","b":"2026-07","tg":"2026-07-15","ub":0.0,"ln":1,"g":0,"up":1,"sk":61.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"Transfer Bank","end":"2026-07-29","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-07":0}},{"id":"USR0071","n":"Alif Nahan","r":"umkm","k":"Kuliner","p":"Bali","q":"Q1","b":"2026-03","tg":"2026-03-15","ub":0.0,"ln":2,"g":0,"up":3,"sk":40.7,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-05-27","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-03":0,"2026-04":49000}},{"id":"USR0072","n":"Zeik Leo","r":"umkm","k":"Ritel","p":"Kalimantan Selatan","q":"Q4","b":"2026-10","tg":"2026-10-05","ub":1.0,"ln":3,"g":0,"up":7,"sk":51.0,"rev":98000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-27","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-10":49000,"2026-11":49000}},{"id":"USR0073","n":"Xavi Sapa","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q1","b":"2026-01","tg":"2026-01-15","ub":0.0,"ln":4,"g":1,"up":9,"sk":58.8,"rev":147000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-01","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-01":0,"2026-06":49000,"2026-08":49000,"2026-12":49000}},{"id":"USR0074","n":"Roan Gani","r":"umkm","k":"Agribisnis","p":"DKI Jakarta","q":"Q3","b":"2026-07","tg":"2026-07-15","ub":0.0,"ln":2,"g":0,"up":3,"sk":64.3,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-11-13","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-07":0,"2026-10":49000}},{"id":"USR0075","n":"Giata Nada","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q1","b":"2026-03","tg":"2026-03-22","ub":null,"ln":10,"g":0,"up":141,"sk":62.6,"rev":13500000.0,"pl":"Premium Mitra","mt":"Virtual Account","end":"2026-12-31","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-03":0,"2026-04":1500000,"2026-05":1500000,"2026-06":1500000,"2026-07":1500000,"2026-08":1500000,"2026-09":1500000,"2026-10":1500000,"2026-11":1500000,"2026-12":1500000}},{"id":"USR0076","n":"Icha Cari","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q3","b":"2026-07","tg":"2026-07-16","ub":null,"ln":6,"g":0,"up":75,"sk":65.8,"rev":7500000.0,"pl":"Premium Mitra","mt":"Transfer Bank","end":"2026-12-27","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-07":1500000,"2026-08":1500000,"2026-09":1500000,"2026-10":1500000,"2026-11":1500000}},{"id":"USR0077","n":"Karim Ludin","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q3","b":"2026-07","tg":"2026-07-22","ub":1.0,"ln":1,"g":0,"up":2,"sk":60.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-28","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-11":49000}},{"id":"USR0078","n":"Elsa Moga","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q4","b":"2026-11","tg":"2026-11-27","ub":0.0,"ln":1,"g":0,"up":2,"sk":89.5,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2027-01-07","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-12":49000}},{"id":"USR0079","n":"Xada Azura","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q1","b":"2026-03","tg":"2026-03-26","ub":1.0,"ln":1,"g":1,"up":1,"sk":56.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2027-01-12","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-12":49000}},{"id":"USR0080","n":"Yoga Yuri","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q3","b":"2026-07","tg":"2026-07-07","ub":null,"ln":1,"g":0,"up":5,"sk":70.6,"rev":1500000.0,"pl":"Premium Mitra","mt":"QRIS","end":"2027-01-12","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-12":1500000}},{"id":"USR0081","n":"Ilxa Teula","r":"umkm","k":"Ritel","p":"Jawa Timur","q":"Q4","b":"2026-12","tg":"2026-12-11","ub":1.0,"ln":1,"g":0,"up":1,"sk":53.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"Virtual Account","end":"2026-12-25","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-12":0}},{"id":"USR0082","n":"Keara Gaun","r":"umkm","k":"Agribisnis","p":"Jawa Tengah","q":"Q2","b":"2026-06","tg":"2026-06-04","ub":1.0,"ln":1,"g":0,"up":2,"sk":56.5,"rev":0.0,"pl":"Trial 14 Hari","mt":"Transfer Bank","end":"2026-06-18","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-06":0}},{"id":"USR0083","n":"Hefi Imam","r":"umkm","k":"Kuliner","p":"Kalimantan Timur","q":"Q4","b":"2026-10","tg":"2026-10-04","ub":1.0,"ln":2,"g":0,"up":7,"sk":63.0,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-20","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-10":0,"2026-11":49000}},{"id":"USR0084","n":"Wiula Neis","r":"umkm","k":"Kecantikan&Perawatan","p":"Jawa Barat","q":"Q1","b":"2026-03","tg":"2026-03-04","ub":0.0,"ln":4,"g":1,"up":9,"sk":66.5,"rev":147000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-10","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-03":0,"2026-07":49000,"2026-11":49000,"2026-12":49000}},{"id":"USR0085","n":"Kasan Zefan","r":"umkm","k":"Agribisnis","p":"Bali","q":"Q2","b":"2026-04","tg":"2026-04-17","ub":1.0,"ln":3,"g":0,"up":7,"sk":67.9,"rev":98000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-12-25","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-04":0,"2026-09":49000,"2026-11":49000}},{"id":"USR0086","n":"Syma Azra","r":"umkm","k":"Agribisnis","p":"Lampung","q":"Q1","b":"2026-02","tg":"2026-02-26","ub":1.0,"ln":1,"g":0,"up":2,"sk":70.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"QRIS","end":"2026-03-12","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-02":0}},{"id":"USR0087","n":"Khin Widy","r":"umkm","k":"Fashion","p":"Sulawesi Selatan","q":"Q1","b":"2026-02","tg":"2026-02-28","ub":1.0,"ln":1,"g":0,"up":1,"sk":55.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"Transfer Bank","end":"2026-03-14","c":1,"jc":"Trial tidak lanjut","bs":0,"rs":"-","rm":{"2026-02":0}},{"id":"USR0088","n":"Kaen Firma","r":"umkm","k":"Kuliner","p":"Jawa Timur","q":"Q3","b":"2026-09","tg":"2026-09-24","ub":0.0,"ln":1,"g":0,"up":1,"sk":55.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2026-10-24","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-09":49000}},{"id":"USR0089","n":"Noat Desa","r":"umkm","k":"Ritel","p":"Riau","q":"Q4","b":"2026-11","tg":"2026-11-08","ub":0.0,"ln":2,"g":0,"up":6,"sk":71.8,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-25","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-11":49000}},{"id":"USR0090","n":"Cyera Lanisa","r":"umkm","k":"Agribisnis","p":"Bali","q":"Q4","b":"2026-12","tg":"2026-12-02","ub":1.0,"ln":1,"g":0,"up":1,"sk":60.0,"rev":0.0,"pl":"Trial 14 Hari","mt":"Virtual Account","end":"2026-12-16","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-12":0}},{"id":"USR0091","n":"Luila Gine","r":"umkm","k":"Kuliner","p":"DKI Jakarta","q":"Q3","b":"2026-08","tg":"2026-08-07","ub":0.0,"ln":3,"g":0,"up":7,"sk":57.7,"rev":98000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-11-14","c":1,"jc":"Berbayar berhenti","bs":0,"rs":"-","rm":{"2026-08":0,"2026-09":49000,"2026-10":49000}},{"id":"USR0092","n":"Teuku Sugiono","r":"umkm","k":"Otomotif","p":"Kalimantan Barat","q":"Q3","b":"2026-07","tg":"2026-07-10","ub":0.0,"ln":2,"g":0,"up":6,"sk":55.0,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2026-12-17","c":0,"jc":"-","bs":1,"rs":"Sedang","rm":{"2026-07":0,"2026-11":49000}},{"id":"USR0093","n":"Ravi Said","r":"umkm","k":"Agribisnis","p":"Kalimantan Timur","q":"Q1","b":"2026-03","tg":"2026-03-21","ub":0.0,"ln":3,"g":0,"up":8,"sk":66.4,"rev":98000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2027-01-08","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-03":0,"2026-09":49000,"2026-12":49000}},{"id":"USR0094","n":"Umik Javi","r":"mitra","k":"Mitra (tanpa profil)","p":"Tidak diketahui","q":"Q2","b":"2026-05","tg":"2026-05-17","ub":null,"ln":1,"g":0,"up":20,"sk":57.1,"rev":1500000.0,"pl":"Premium Mitra","mt":"QRIS","end":"2027-01-08","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-12":1500000}},{"id":"USR0095","n":"Ezha Daena","r":"umkm","k":"Agribisnis","p":"Kalimantan Barat","q":"Q4","b":"2026-10","tg":"2026-10-17","ub":1.0,"ln":1,"g":0,"up":5,"sk":69.8,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-30","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-11":49000}},{"id":"USR0096","n":"Xaly Hilda","r":"umkm","k":"Agribisnis","p":"Kalimantan Selatan","q":"Q4","b":"2026-10","tg":"2026-10-18","ub":1.0,"ln":2,"g":0,"up":4,"sk":57.8,"rev":49000.0,"pl":"Premium UMKM","mt":"QRIS","end":"2026-12-18","c":0,"jc":"-","bs":1,"rs":"Tinggi","rm":{"2026-10":0,"2026-11":49000}},{"id":"USR0097","n":"Azwo Rusli","r":"umkm","k":"Ritel","p":"Sumatera Selatan","q":"Q2","b":"2026-05","tg":"2026-05-20","ub":0.0,"ln":3,"g":0,"up":6,"sk":66.0,"rev":98000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-08","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-05":0,"2026-10":49000,"2026-12":49000}},{"id":"USR0098","n":"Veia Orira","r":"umkm","k":"Ritel","p":"Banten","q":"Q1","b":"2026-01","tg":"2026-01-29","ub":0.0,"ln":1,"g":0,"up":3,"sk":84.3,"rev":49000.0,"pl":"Premium UMKM","mt":"Virtual Account","end":"2027-01-01","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-12":49000}},{"id":"USR0099","n":"Besa Sian","r":"umkm","k":"Ritel","p":"Jawa Barat","q":"Q3","b":"2026-07","tg":"2026-07-01","ub":0.0,"ln":1,"g":0,"up":3,"sk":45.7,"rev":49000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2027-01-09","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-12":49000}},{"id":"USR0100","n":"Diara Peuna","r":"umkm","k":"Ritel","p":"Lampung","q":"Q2","b":"2026-06","tg":"2026-06-16","ub":0.0,"ln":3,"g":0,"up":11,"sk":75.5,"rev":98000.0,"pl":"Premium UMKM","mt":"Transfer Bank","end":"2027-01-02","c":0,"jc":"-","bs":0,"rs":"-","rm":{"2026-06":0,"2026-09":49000,"2026-12":49000}}]};

const state = {
  allRows: [],
  months: MONTHS_2026,
  model: null,
  sourceLabel: 'Data bawaan (simulasi 99 pelanggan)',
  filters: {
    quarter: '',
    role: '',
    category: '',
    plan: '',
    status: ''
  },
  showSmallSegments: true,
  riskTier: 'all',
  riskQuery: ''
};

const $ = (id) => document.getElementById(id);
const numFmt = new Intl.NumberFormat('id-ID');

function esc(val) {
  return String(val ?? '').replace(/[&<>"]/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]
  ));
}

function fmtPct(v) {
  return ((v || 0) * 100).toFixed(1).replace('.', ',') + '%';
}

function fmtDec1(v) {
  return (v || 0).toFixed(1).replace('.', ',');
}

function fmtDec2(v) {
  return (v || 0).toFixed(2).replace('.', ',');
}

function fmtRpFull(v) {
  return 'Rp' + numFmt.format(Math.round(v || 0));
}

function fmtRpCompact(v) {
  const abs = Math.abs(v || 0);
  if (abs >= 1_000_000) {
    return 'Rp' + (v / 1_000_000).toFixed(2).replace('.', ',') + ' juta';
  }
  if (abs >= 1_000) {
    return 'Rp' + Math.round(v / 1_000) + ' ribu';
  }
  return fmtRpFull(v);
}

function fmtDateShort(iso) {
  if (!iso || !iso.includes('-')) return '-';
  const parts = iso.split('-');
  const m = Number(parts[1]);
  return `${Number(parts[2])} ${MONTH_NAMES[m - 1] || parts[1]} ${parts[0]}`;
}

function monthLabel(ym) {
  const m = Number(ym.slice(5, 7));
  return MONTH_NAMES[m - 1] || ym;
}

function roleLabel(r) {
  if (r === 'umkm') return 'UMKM';
  if (r === 'mitra') return 'Mitra';
  return r;
}

function daysBetween(startIso, endIso) {
  const a = new Date(startIso + 'T00:00:00');
  const b = new Date(endIso + 'T00:00:00');
  return Math.round((b - a) / 86400000);
}

function sum(arr, fn) {
  return arr.reduce((acc, item) => acc + fn(item), 0);
}

function avg(arr, fn) {
  return arr.length ? sum(arr, fn) / arr.length : 0;
}

function groupBy(arr, keyFn) {
  const map = new Map();
  arr.forEach((item) => {
    const k = keyFn(item);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(item);
  });
  return Array.from(map.entries());
}

/* ---------- CSV PARSER ---------- */
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const clean = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (inQuotes) {
      if (c === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && clean[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  const headers = (rows.shift() || []).map((h) => h.trim());
  return rows.map((r) => Object.fromEntries(headers.map((h, idx) => [h, r[idx] === undefined ? '' : r[idx]])));
}

function buildRowsFromCSV(dataRows, trxRows) {
  const revMap = {};
  (trxRows || []).forEach((t) => {
    if (t.status_pembayaran !== 'Berhasil') return;
    const month = (t.waktu_transaksi || t.tanggal_mulai || '').slice(0, 7);
    if (!month) return;
    if (!revMap[t.user_id]) revMap[t.user_id] = {};
    revMap[t.user_id][month] = (revMap[t.user_id][month] || 0) + (+t.nominal || 0);
  });

  return dataRows.map((d) => ({
    id: d.user_id || '',
    n: d.nama,
    r: d.role,
    k: d.kategori_bisnis,
    p: d.provinsi,
    q: d.kuartal_daftar,
    b: d.bulan_daftar,
    tg: d.tanggal_pembuatan,
    ub: d.umur_bisnis === '' || d.umur_bisnis == null ? null : +d.umur_bisnis,
    ln: +d.n_langganan || 0,
    g: +d.n_gagal_bayar || 0,
    up: +d.n_upload || 0,
    sk: d.skor_rata === '' || d.skor_rata == null ? null : +d.skor_rata,
    rev: +d.total_pendapatan || 0,
    pl: d.paket_terakhir,
    mt: d.metode_terakhir,
    end: d.berakhir_terakhir,
    c: +d.churn || 0,
    jc: d.jenis_churn,
    bs: +d.berisiko || 0,
    rs: d.risiko,
    rm: revMap[d.user_id] || {}
  }));
}

/* ---------- LOGISTIC REGRESSION (class_weight balanced, L2 C=1) ---------- */
function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
    }
    [M[i], M[p]] = [M[p], M[i]];
    for (let j = i + 1; j < n; j++) {
      const f = M[j][i] / M[i][i];
      for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k];
    }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k];
    x[i] = s / M[i][i];
  }
  return x;
}

function fitLogistic(X, y) {
  const n = X.length;
  const d = X[0].length;
  const mu = [];
  const sd = [];
  for (let j = 0; j < d; j++) {
    const m = X.reduce((s, r) => s + r[j], 0) / n;
    mu.push(m);
    sd.push(Math.sqrt(X.reduce((s, r) => s + (r[j] - m) ** 2, 0) / n) || 1);
  }
  const Z = X.map((r) => [1, ...r.map((v, j) => (v - mu[j]) / sd[j])]);
  const n1 = sum(y, (v) => v);
  const n0 = n - n1;
  if (!n1 || !n0) return null;

  const sw = y.map((v) => (v ? n / (2 * n1) : n / (2 * n0)));
  let w = Array(d + 1).fill(0);
  for (let it = 0; it < 60; it++) {
    const p = Z.map((z) => 1 / (1 + Math.exp(-z.reduce((s, v, j) => s + v * w[j], 0))));
    const g = Array(d + 1).fill(0);
    const H = Array.from({ length: d + 1 }, () => Array(d + 1).fill(0));
    Z.forEach((z, i) => {
      const e = sw[i] * (p[i] - y[i]);
      const h = sw[i] * p[i] * (1 - p[i]);
      for (let a = 0; a <= d; a++) {
        g[a] += e * z[a];
        for (let b = 0; b <= d; b++) H[a][b] += h * z[a] * z[b];
      }
    });
    for (let a = 1; a <= d; a++) {
      g[a] += w[a];
      H[a][a] += 1;
    }
    const step = solveLinear(H, g);
    w = w.map((v, j) => v - step[j]);
    if (Math.max(...step.map(Math.abs)) < 1e-9) break;
  }
  return { mu, sd, w };
}

function predictProb(model, r) {
  return 1 / (1 + Math.exp(-(model.w[0] + r.reduce((s, v, j) => s + model.w[j + 1] * (v - model.mu[j]) / model.sd[j], 0))));
}

function median(arr) {
  const s = arr.filter((v) => v != null).sort((a, b) => a - b);
  if (!s.length) return 0;
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function runModel(rows) {
  if (rows.length < 20) return null;
  const medUb = median(rows.map((r) => r.ub));
  const medSk = median(rows.map((r) => r.sk));
  const X = rows.map((r) => [
    r.r === 'mitra' ? 1 : 0,
    r.ub == null ? medUb : r.ub,
    r.g,
    Math.log1p(r.up),
    r.sk == null ? medSk : r.sk,
    +(r.tg || r.b + '-01').slice(5, 7)
  ]);
  const y = rows.map((r) => r.c);
  const full = fitLogistic(X, y);
  if (!full) return null;

  let seed = 12345;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const fold = Array(rows.length).fill(0);
  [0, 1].forEach((cls) => {
    const ix = y.map((v, i) => (v === cls ? i : -1)).filter((i) => i >= 0);
    for (let i = ix.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [ix[i], ix[j]] = [ix[j], ix[i]];
    }
    ix.forEach((i, k) => {
      fold[i] = k % 5;
    });
  });

  const pr = Array(rows.length).fill(0.5);
  for (let f = 0; f < 5; f++) {
    const tr = X.map((_, i) => i).filter((i) => fold[i] !== f);
    const m = fitLogistic(tr.map((i) => X[i]), tr.map((i) => y[i]));
    if (m) {
      X.forEach((r, i) => {
        if (fold[i] === f) pr[i] = predictProb(m, r);
      });
    }
  }

  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  pr.forEach((p, i) => {
    const pred = p >= 0.5 ? 1 : 0;
    if (pred && y[i]) tp++;
    else if (pred) fp++;
    else if (y[i]) fn++;
    else tn++;
  });

  const accuracy = (tp + tn) / rows.length;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;

  const idx = pr.map((_, i) => i).sort((a, b) => pr[a] - pr[b]);
  const rk = Array(rows.length);
  let i = 0;
  while (i < idx.length) {
    let j = i;
    while (j + 1 < idx.length && pr[idx[j + 1]] === pr[idx[i]]) j++;
    for (let k = i; k <= j; k++) rk[idx[k]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  const np = sum(y, (v) => v);
  const nn = y.length - np;
  const auc = np && nn ? (sum(y.map((v, idx2) => (v ? rk[idx2] : 0)), (v) => v) - (np * (np + 1)) / 2) / (np * nn) : 0.5;

  return {
    model: { accuracy, precision, recall, f1, roc_auc: auc },
    koef: Object.fromEntries(FEATURE_NAMES.map((k, j) => [k, full.w[j + 1]]))
  };
}

/* ---------- TOOLTIP CONTROLLER ---------- */
const tooltipEl = $('chartTooltip');

function showTooltip(ev, title, main, sub) {
  if (!tooltipEl) return;
  tooltipEl.innerHTML =
    `<div class="tooltip-title">${esc(title)}</div>` +
    `<div class="tooltip-main">${esc(main)}</div>` +
    (sub ? `<div class="tooltip-sub">${esc(sub)}</div>` : '');
  tooltipEl.hidden = false;
  positionTooltip(ev);
}

function positionTooltip(ev) {
  if (!tooltipEl || tooltipEl.hidden) return;
  const pad = 14;
  let x = (ev.clientX || 0) + 16;
  let y = (ev.clientY || 0) + 16;
  if (!ev.clientX && ev.currentTarget) {
    const r = ev.currentTarget.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.bottom + 8;
  }
  const rect = tooltipEl.getBoundingClientRect();
  if (x + rect.width + pad > window.innerWidth) x = Math.max(pad, window.innerWidth - rect.width - pad);
  if (y + rect.height + pad > window.innerHeight) y = Math.max(pad, y - rect.height - 26);
  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${y}px`;
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.hidden = true;
}

function bindTooltipTargets(root) {
  root.querySelectorAll('[data-tip-title]').forEach((el) => {
    const t = el.getAttribute('data-tip-title') || '';
    const m = el.getAttribute('data-tip-main') || '';
    const s = el.getAttribute('data-tip-sub') || '';
    el.addEventListener('mouseenter', (e) => showTooltip(e, t, m, s));
    el.addEventListener('mousemove', positionTooltip);
    el.addEventListener('mouseleave', hideTooltip);
    el.addEventListener('focus', (e) => showTooltip(e, t, m, s));
    el.addEventListener('blur', hideTooltip);
  });
}

/* ---------- FILTER HELPERS ---------- */
function getFilteredRows() {
  const { quarter, role, category, plan, status } = state.filters;
  return state.allRows.filter((x) => {
    if (quarter && x.q !== quarter) return false;
    if (role && x.r !== role) return false;
    if (category && x.k !== category) return false;
    if (plan && x.pl !== plan) return false;
    if (status === 'Aktif' && x.c !== 0) return false;
    if (status === 'Churn' && x.c !== 1) return false;
    return true;
  });
}

function getScopeDescription(filteredCount) {
  const f = state.filters;
  const active = [];
  if (f.quarter) active.push(`Periode ${f.quarter}`);
  if (f.role) active.push(`Peran ${roleLabel(f.role)}`);
  if (f.category) active.push(`Kategori ${f.category}`);
  if (f.plan) active.push(`Paket ${f.plan}`);
  if (f.status) active.push(`Status ${f.status}`);
  if (!active.length) return `Seluruh data (${filteredCount} pelanggan)`;
  return `${active.join(' · ')} (${filteredCount} pelanggan)`;
}

function populateFilterOptions() {
  const setSelect = (id, vals, allLabel, labelFn = (v) => v) => {
    const sel = $(id);
    const current = sel.value;
    sel.innerHTML = `<option value="">${esc(allLabel)}</option>` +
      vals.map((v) => `<option value="${esc(v)}">${esc(labelFn(v))}</option>`).join('');
    if (vals.includes(current)) sel.value = current;
  };

  setSelect('filterQuarter', [...new Set(state.allRows.map((r) => r.q))].sort(), 'Semua periode');
  setSelect('filterRole', [...new Set(state.allRows.map((r) => r.r))].sort(), 'Semua peran', roleLabel);
  setSelect('filterCategory', [...new Set(state.allRows.map((r) => r.k))].sort(), 'Semua kategori');
  setSelect('filterPlan', [...new Set(state.allRows.map((r) => r.pl))].sort(), 'Semua paket');
}

function renderActiveFilterChips(filteredCount) {
  const f = state.filters;
  const defs = [
    ['quarter', 'Periode', f.quarter, (v) => v],
    ['role', 'Peran', f.role, roleLabel],
    ['category', 'Kategori', f.category, (v) => v],
    ['plan', 'Paket', f.plan, (v) => v],
    ['status', 'Status', f.status, (v) => v]
  ].filter((d) => d[2]);

  const chipsEl = $('activeChips');
  if (!defs.length) {
    chipsEl.innerHTML = '<span class="chip chip-empty">Filter aktif: Tidak ada (menampilkan seluruh data)</span>';
    $('btnResetFilters').hidden = true;
  } else {
    chipsEl.innerHTML = defs.map(([key, label, val, fn]) => (
      `<span class="chip">${esc(label)}: <strong>${esc(fn(val))}</strong>` +
      `<button type="button" data-clear-filter="${key}" aria-label="Hapus filter ${esc(label)}">&times;</button></span>`
    )).join('');
    $('btnResetFilters').hidden = false;

    chipsEl.querySelectorAll('[data-clear-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-clear-filter');
        state.filters[key] = '';
        syncSelectsFromState();
        renderAll();
      });
    });
  }

  $('filterCount').textContent = `Menampilkan ${filteredCount} dari ${state.allRows.length} pelanggan`;
}

function syncSelectsFromState() {
  $('filterQuarter').value = state.filters.quarter;
  $('filterRole').value = state.filters.role;
  $('filterCategory').value = state.filters.category;
  $('filterPlan').value = state.filters.plan;
  $('filterStatus').value = state.filters.status;
}

/* ---------- RENDER SECTION 1: RINGKASAN ---------- */
function renderSummary(rows) {
  const n = rows.length;
  const ch = sum(rows, (x) => x.c);
  const active = n - ch;
  const rate = n ? ch / n : 0;
  const trialChurn = rows.filter((x) => x.jc === 'Trial tidak lanjut').length;
  const paidChurn = rows.filter((x) => x.jc === 'Berbayar berhenti').length;
  const atRisk = rows.filter((x) => x.c === 0 && x.bs === 1);
  const riskHigh = atRisk.filter((x) => x.rs === 'Tinggi').length;
  const riskMed = atRisk.filter((x) => x.rs === 'Sedang').length;
  const activeSafe = active - atRisk.length;
  const totalRev = sum(rows, (x) => x.rev);
  const avgRev = avg(rows, (x) => x.rev);

  $('kpiGrid').innerHTML = [
    `<div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Total Pelanggan</span></div>
      <div class="kpi-value">${numFmt.format(n)}</div>
      <div class="kpi-sub">${active} aktif · ${ch} churn aktual</div>
    </div>`,
    `<div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Churn Aktual</span><span class="kpi-badge kpi-badge-actual">Sudah terjadi</span></div>
      <div class="kpi-value">${numFmt.format(ch)}</div>
      <div class="kpi-sub">${trialChurn} trial tidak lanjut · ${paidChurn} berbayar berhenti</div>
    </div>`,
    `<div class="kpi-card kpi-churn-rate">
      <div class="kpi-top"><span class="kpi-label">Churn Rate Aktual</span></div>
      <div class="kpi-value">${fmtPct(rate)}</div>
      <div class="kpi-sub">${ch} dari ${n} pelanggan</div>
    </div>`,
    `<div class="kpi-card kpi-risk">
      <div class="kpi-top"><span class="kpi-label">Pelanggan Berisiko</span><span class="kpi-badge kpi-badge-pred">Belum churn</span></div>
      <div class="kpi-value">${numFmt.format(atRisk.length)}</div>
      <div class="kpi-sub">Berakhir ≤ 14 hari · ${riskHigh} Tinggi, ${riskMed} Sedang</div>
    </div>`,
    `<div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Total Pendapatan</span></div>
      <div class="kpi-value">${fmtRpCompact(totalRev)}</div>
      <div class="kpi-sub">Rata-rata ${fmtRpCompact(avgRev)} / pelanggan</div>
    </div>`
  ].join('');

  $('scopeTagDonut').textContent = getScopeDescription(n);

  // Donut chart
  const segments = [
    { label: 'Aktif aman (> 14 hari)', val: activeSafe, color: '#1a56db', desc: 'Pelanggan aktif yang belum mendekati masa berakhir 14 hari' },
    { label: 'Aktif berisiko (≤ 14 hari)', val: atRisk.length, color: '#60a5fa', desc: 'Masih aktif saat ini, perlu tindak lanjut sebelum jatuh tempo' },
    { label: 'Churn: Trial tidak lanjut', val: trialChurn, color: '#f97316', desc: 'Sudah berakhir di fase Trial 14 Hari tanpa lanjut berbayar' },
    { label: 'Churn: Berbayar berhenti', val: paidChurn, color: '#c2410c', desc: 'Sudah berakhir setelah pernah berlangganan paket berbayar' }
  ];

  const r = 68;
  const cx = 98;
  const cy = 98;
  let offset = 0;

  const circles = n
    ? segments.filter((s) => s.val > 0).map((s) => {
      const frac = s.val / n;
      if (frac >= 0.9999) {
        offset += s.val;
        return `<circle class="donut-seg" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="26" tabindex="0" data-tip-title="${esc(s.label)}" data-tip-main="${fmtPct(frac)} · ${s.val} dari ${n} pelanggan" data-tip-sub="${esc(s.desc)}"></circle>`;
      }
      const start = -90 + (offset / n) * 360;
      const end = start + frac * 360;
      offset += s.val;
      const point = (angle) => {
        const rad = (angle * Math.PI) / 180;
        return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
      };
      const [x1, y1] = point(start);
      const [x2, y2] = point(end);
      const largeArc = frac > 0.5 ? 1 : 0;
      return `<path class="donut-seg" d="M ${x1.toFixed(3)} ${y1.toFixed(3)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}" fill="none" stroke="${s.color}" stroke-width="26" stroke-linecap="butt" tabindex="0" data-tip-title="${esc(s.label)}" data-tip-main="${fmtPct(frac)} · ${s.val} dari ${n} pelanggan" data-tip-sub="${esc(s.desc)}"></path>`;
    }).join('')
    : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2e8f4" stroke-width="26"></circle>`;

  const legendHtml = segments.map((s) => {
    const frac = n ? s.val / n : 0;
    return `<div class="donut-row">
      <div class="donut-row-left"><i class="swatch" style="background:${s.color}"></i><span>${esc(s.label)}</span></div>
      <div class="donut-row-right">${s.val} <small>(${fmtPct(frac)})</small></div>
    </div>`;
  }).join('');

  $('statusDonutWrap').innerHTML = `
    <svg class="donut-svg" viewBox="0 0 196 196" role="img" aria-label="Diagram donat komposisi status pelanggan">
      ${circles}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="24" font-weight="700" fill="#0b1f3f">${n}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="12.5" font-weight="500" fill="#4a5a70">pelanggan</text>
    </svg>
    <div class="donut-legend">${legendHtml}</div>
  `;
  bindTooltipTargets($('statusDonutWrap'));

  const trialTotal = rows.filter((x) => /^Trial/.test(x.pl)).length;
  const premTotal = n - trialTotal;
  const premChurn = rows.filter((x) => !/^Trial/.test(x.pl) && x.c === 1).length;

  $('breakdownWrap').innerHTML = `
    <div class="breakdown-grid">
      <div class="mini-stat mini-stat-orange">
        <div class="mini-stat-title">Paket Terakhir: Trial 14 Hari</div>
        <div class="mini-stat-val">${trialTotal ? fmtPct(trialChurn / trialTotal) : '0,0%'}</div>
        <div class="mini-stat-desc">${trialChurn} churn dari ${trialTotal} pelanggan trial</div>
      </div>
      <div class="mini-stat mini-stat-blue">
        <div class="mini-stat-title">Paket Terakhir: Premium</div>
        <div class="mini-stat-val">${premTotal ? fmtPct(premChurn / premTotal) : '0,0%'}</div>
        <div class="mini-stat-desc">${premChurn} churn dari ${premTotal} pelanggan berbayar</div>
      </div>
      <div class="mini-stat mini-stat-orange">
        <div class="mini-stat-title">Antrean Risiko Tinggi (Aktif)</div>
        <div class="mini-stat-val">${riskHigh} pelanggan</div>
        <div class="mini-stat-desc">Masih trial, gagal bayar, atau upload &lt; 5 kali</div>
      </div>
      <div class="mini-stat mini-stat-blue">
        <div class="mini-stat-title">Antrean Risiko Sedang (Aktif)</div>
        <div class="mini-stat-val">${riskMed} pelanggan</div>
        <div class="mini-stat-desc">Berakhir ≤ 14 hari tanpa sinyal risiko tinggi</div>
      </div>
    </div>
  `;
}

/* ---------- RENDER SECTION 2: TREN BULANAN ---------- */
function renderMonthlyTrends(rows) {
  const months = state.months;
  // 2A: Monthly Revenue & Monthly Churn (by berakhir_terakhir)
  const monthlyData = months.map((m) => {
    const rev = sum(rows, (r) => r.rm[m] || 0);
    const churnCount = rows.filter((r) => r.c === 1 && (r.end || '').slice(0, 7) === m).length;
    return { m, label: monthLabel(m), rev, revM: rev / 1_000_000, churnCount };
  });

  const maxRevM = Math.max(...monthlyData.map((d) => d.revM), 1);
  const maxCh = Math.max(...monthlyData.map((d) => d.churnCount), 1);
  const peakRev = monthlyData.reduce((best, d) => (d.rev > best.rev ? d : best), monthlyData[0]);
  const peakCh = monthlyData.reduce((best, d) => (d.churnCount > best.churnCount ? d : best), monthlyData[0]);

  const W = 580;
  const H = 260;
  const padL = 46;
  const padR = 42;
  const padT = 28;
  const padB = 38;
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const slot = pw / monthlyData.length;
  const barW = Math.min(26, slot * 0.56);

  const yRevTicks = [0, 0.5, 1].map((t) => ({
    y: padT + ph * (1 - t),
    val: maxRevM * t
  }));

  const gridSvg = yRevTicks.map((tk) => `
    <line x1="${padL}" y1="${tk.y}" x2="${W - padR}" y2="${tk.y}" stroke="#e2e8f4" stroke-dasharray="3 3"></line>
    <text x="${padL - 8}" y="${tk.y + 4}" text-anchor="end" font-size="11.5" fill="#4a5a70">${fmtDec1(tk.val)}</text>
  `).join('');

  const rightTicks = [0, Math.ceil(maxCh / 2), maxCh].map((v) => {
    const y = padT + ph - (v / maxCh) * ph;
    return `<text x="${W - padR + 8}" y="${y + 4}" text-anchor="start" font-size="11.5" fill="#b84407">${v}</text>`;
  }).join('');

  const linePts = monthlyData.map((d, i) => {
    const x = padL + i * slot + slot / 2;
    const y = padT + ph - (d.churnCount / maxCh) * ph;
    return [x, y, d];
  });

  const pathD = linePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

  const barsAndDots = monthlyData.map((d, i) => {
    const cx = padL + i * slot + slot / 2;
    const bx = cx - barW / 2;
    const bh = (d.revM / maxRevM) * ph;
    const by = padT + ph - bh;
    const cy = padT + ph - (d.churnCount / maxCh) * ph;
    const isPeakRev = peakRev && peakRev.rev > 0 && d.m === peakRev.m;
    const isPeakCh = peakCh && peakCh.churnCount > 0 && d.m === peakCh.m;
    const partialNote = d.m === '2026-12' ? ' · Parsial s.d. 15 Des 2026' : '';
    const tipSub = `Churn aktual (berakhir bulan ini): ${d.churnCount} pelanggan${partialNote}`;

    return `
      <g class="chart-hover-target" tabindex="0"
         data-tip-title="${d.label} 2026"
         data-tip-main="Pendapatan: ${fmtRpFull(d.rev)} (${fmtRpCompact(d.rev)})"
         data-tip-sub="${esc(tipSub)}">
        <rect x="${padL + i * slot}" y="${padT}" width="${slot}" height="${ph}" fill="transparent"></rect>
        <rect x="${bx}" y="${by}" width="${barW}" height="${Math.max(bh, 2)}" rx="5" fill="${isPeakRev ? '#0b1f3f' : '#1a56db'}"></rect>
        <text x="${cx}" y="${H - 14}" text-anchor="middle" font-size="12" font-weight="500" fill="#4a5a70">${d.label}</text>
        <circle cx="${cx}" cy="${cy}" r="${isPeakCh ? 6 : 4.5}" fill="#f97316" stroke="#ffffff" stroke-width="2"></circle>
        ${isPeakCh ? `<text x="${cx}" y="${Math.max(14, cy - 10)}" text-anchor="middle" font-size="11" font-weight="700" fill="#b84407">${d.churnCount} churn</text>` : ''}
      </g>
    `;
  }).join('');

  $('trendComboChart').innerHTML = `
    <svg class="svg-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik pendapatan bulanan dan jumlah churn aktual per bulan">
      <text x="${padL}" y="13" font-size="11.5" font-weight="600" fill="#1546b3">Pendapatan (Rp juta)</text>
      <text x="${W - padR}" y="13" text-anchor="end" font-size="11.5" font-weight="600" fill="#b84407">Churn (pelanggan)</text>
      ${gridSvg}
      ${rightTicks}
      <path d="${pathD}" fill="none" stroke="#f97316" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"></path>
      ${barsAndDots}
    </svg>
  `;
  bindTooltipTargets($('trendComboChart'));

  // 2B: Cohort Signup Chart (by bulan_daftar)
  const cohortData = months.map((m) => {
    const sub = rows.filter((r) => r.b === m);
    const ch = sum(sub, (r) => r.c);
    const ac = sub.length - ch;
    return { m, label: monthLabel(m), total: sub.length, ch, ac };
  });

  const maxCohort = Math.max(...cohortData.map((d) => d.total), 1);
  const peakCoh = cohortData.reduce((best, d) => (d.total > best.total ? d : best), cohortData[0]);

  const cohortGrid = [0, 0.5, 1].map((t) => {
    const y = padT + ph * (1 - t);
    return `
      <line x1="${padL}" y1="${y}" x2="${W - 18}" y2="${y}" stroke="#e2e8f4" stroke-dasharray="3 3"></line>
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11.5" fill="#4a5a70">${Math.round(maxCohort * t)}</text>
    `;
  }).join('');

  const slotC = (W - padL - 18) / cohortData.length;
  const barWC = Math.min(28, slotC * 0.6);

  const cohortBars = cohortData.map((d, i) => {
    const cx = padL + i * slotC + slotC / 2;
    const bx = cx - barWC / 2;
    const chH = (d.ch / maxCohort) * ph;
    const acH = (d.ac / maxCohort) * ph;
    const totH = chH + acH;
    const yTop = padT + ph - totH;
    const yCh = padT + ph - chH;
    const rate = d.total ? d.ch / d.total : 0;
    const qNote = ['2026-10', '2026-11', '2026-12'].includes(d.m) ? ' · Kohort Q4 masih baru' : '';

    return `
      <g class="chart-hover-target" tabindex="0"
         data-tip-title="Daftar ${d.label} 2026 (${d.total} pelanggan)"
         data-tip-main="Churn ${fmtPct(rate)} · ${d.ch} dari ${d.total} pelanggan"
         data-tip-sub="Masih aktif: ${d.ac} pelanggan${qNote}">
        <rect x="${padL + i * slotC}" y="${padT}" width="${slotC}" height="${ph}" fill="transparent"></rect>
        ${d.ac > 0 ? `<rect x="${bx}" y="${yTop}" width="${barWC}" height="${acH}" rx="4" fill="#1a56db"></rect>` : ''}
        ${d.ch > 0 ? `<rect x="${bx}" y="${yCh}" width="${barWC}" height="${chH}" rx="4" fill="#f97316"></rect>` : ''}
        <text x="${cx}" y="${H - 14}" text-anchor="middle" font-size="12" font-weight="500" fill="#4a5a70">${d.label}</text>
        ${d.total > 0 ? `<text x="${cx}" y="${Math.max(14, yTop - 6)}" text-anchor="middle" font-size="11" font-weight="${d.m === peakCoh.m ? '700' : '500'}" fill="${d.m === peakCoh.m ? '#0b1f3f' : '#4a5a70'}">${d.total}</text>` : ''}
      </g>
    `;
  }).join('');

  $('cohortChart').innerHTML = `
    <svg class="svg-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik kohort pelanggan baru dan churn per bulan daftar">
      <text x="${padL}" y="13" font-size="11.5" font-weight="600" fill="#0b1f3f">Jumlah pendaftar baru (pelanggan)</text>
      ${cohortGrid}
      ${cohortBars}
    </svg>
  `;
  bindTooltipTargets($('cohortChart'));
}

/* ---------- RENDER SECTION 3: SEGMEN ---------- */
function computeSegmentChurn(rows, keyFn, labelFn = (v) => v) {
  const minN = state.showSmallSegments ? 1 : 5;
  return groupBy(rows, keyFn)
    .filter(([, list]) => list.length >= minN)
    .map(([rawKey, list]) => {
      const ch = sum(list, (x) => x.c);
      const n = list.length;
      const rate = n ? ch / n : 0;
      const avgRev = avg(list, (x) => x.rev);
      return {
        label: labelFn(rawKey),
        rate,
        ch,
        n,
        small: n < 5,
        avgRev
      };
    })
    .sort((a, b) => b.rate - a.rate || b.n - a.n);
}

function renderSegmentChurnBars(containerId, items) {
  const el = $(containerId);
  if (!items.length) {
    el.innerHTML = '<p class="empty-state">Tidak ada segmen yang memenuhi filter atau batas sampel minimum.</p>';
    return;
  }
  const maxVal = Math.max(...items.map((d) => d.rate), 0.01);
  const stable = items.filter((d) => !d.small);
  const topLabel = stable.length > 1 ? stable[0].label : null;
  const lowLabel = stable.length > 1 ? stable[stable.length - 1].label : null;

  el.innerHTML = `<div class="bar-list">` + items.map((d) => {
    const pctW = (d.rate / maxVal) * 100;
    const isPeak = d.label === topLabel && d.rate > 0;
    const isLow = d.label === lowLabel;
    let badge = '';
    if (d.small) badge = `<span class="pill-small">sampel &lt; 5</span>`;
    else if (isPeak) badge = `<span class="pill-peak">Tertinggi</span>`;
    else if (isLow) badge = `<span class="pill-low">Terendah</span>`;

    const tipSub = `Rata-rata pendapatan: ${fmtRpCompact(d.avgRev)} (${fmtRpFull(d.avgRev)})${d.small ? ' · Hati-hati: sampel kecil (< 5)' : ''}`;
    return `
      <div class="bar-row" tabindex="0"
           data-tip-title="${esc(d.label)}"
           data-tip-main="Churn ${fmtPct(d.rate)} · ${d.ch} dari ${d.n} pelanggan"
           data-tip-sub="${esc(tipSub)}">
        <div class="bar-label-wrap">
          <span class="bar-label">${esc(d.label)}</span>
          ${badge}
        </div>
        <div class="bar-track">
          <i class="bar-fill ${d.small ? 'bar-fill-muted' : ''}" style="width:${Math.max(pctW, d.rate > 0 ? 3 : 0)}%"></i>
        </div>
        <div class="bar-val">
          <span>${fmtPct(d.rate)}</span>
          <small>${d.ch} dari ${d.n}</small>
        </div>
      </div>
    `;
  }).join('') + `</div>`;

  bindTooltipTargets(el);
}

function renderVolumeBars(containerId, items, valueFmt, subFmt) {
  const el = $(containerId);
  if (!items.length) {
    el.innerHTML = '<p class="empty-state">Tidak ada data untuk filter ini.</p>';
    return;
  }
  const maxVal = Math.max(...items.map((d) => d.val), 1);
  el.innerHTML = `<div class="bar-list">` + items.map((d, idx) => {
    const pctW = (d.val / maxVal) * 100;
    return `
      <div class="bar-row" tabindex="0"
           data-tip-title="${esc(d.label)}"
           data-tip-main="${esc(d.tipMain)}"
           data-tip-sub="${esc(d.tipSub)}">
        <div class="bar-label-wrap">
          <span class="bar-label">${esc(d.label)}</span>
          ${idx === 0 ? '<span class="pill-low">Terbesar</span>' : ''}
        </div>
        <div class="bar-track">
          <i class="bar-fill bar-fill-blue" style="width:${Math.max(pctW, 3)}%"></i>
        </div>
        <div class="bar-val">
          <span>${valueFmt(d.val)}</span>
          <small>${subFmt(d)}</small>
        </div>
      </div>
    `;
  }).join('') + `</div>`;

  bindTooltipTargets(el);
}

function renderSegments(rows) {
  renderSegmentChurnBars('segPlan', computeSegmentChurn(rows, (x) => x.pl));
  renderSegmentChurnBars('segRole', computeSegmentChurn(rows, (x) => x.r, roleLabel));
  renderSegmentChurnBars('segMethod', computeSegmentChurn(rows, (x) => x.mt));
  renderSegmentChurnBars('segCategory', computeSegmentChurn(rows, (x) => x.k));
  renderSegmentChurnBars('segQuarter', computeSegmentChurn(rows, (x) => x.q));

  const totalN = rows.length || 1;
  const catVol = groupBy(rows, (x) => x.k)
    .map(([label, list]) => {
      const ch = sum(list, (x) => x.c);
      return {
        label,
        val: list.length,
        share: list.length / totalN,
        ch,
        tipMain: `${list.length} pelanggan (${fmtPct(list.length / totalN)} dari total)`,
        tipSub: `Churn: ${ch} dari ${list.length} pelanggan (${fmtPct(ch / list.length)})`
      };
    })
    .sort((a, b) => b.val - a.val);

  renderVolumeBars('volCategory', catVol, (v) => `${v} plg`, (d) => fmtPct(d.share));

  const totalRev = sum(rows, (x) => x.rev) || 1;
  const provVol = groupBy(rows, (x) => x.p)
    .map(([label, list]) => {
      const rev = sum(list, (x) => x.rev);
      return {
        label,
        val: rev,
        n: list.length,
        share: rev / totalRev,
        tipMain: `${fmtRpFull(rev)} (${fmtPct(rev / totalRev)} dari total)`,
        tipSub: `Dari ${list.length} pelanggan · rata-rata ${fmtRpCompact(rev / list.length)}`
      };
    })
    .sort((a, b) => b.val - a.val)
    .slice(0, 6);

  renderVolumeBars('volProvince', provVol, fmtRpCompact, (d) => `${d.n} plg · ${fmtPct(d.share)}`);
}

/* ---------- RENDER SECTION 4: FAKTOR & MODEL ---------- */
function renderFactorsAndModel(rows) {
  const churned = rows.filter((x) => x.c === 1);
  const active = rows.filter((x) => x.c === 0);

  const avgSkor = (arr) => {
    const valid = arr.filter((x) => x.sk != null);
    return valid.length ? avg(valid, (x) => x.sk) : null;
  };

  const metrics = [
    ['Jumlah upload mutasi', (a) => avg(a, (x) => x.up), fmtDec1, (c, a) => `${fmtDec1(c - a)} kali`],
    ['Jumlah langganan', (a) => avg(a, (x) => x.ln), fmtDec1, (c, a) => `${fmtDec1(c - a)} kali`],
    ['Pendapatan per pelanggan', (a) => avg(a, (x) => x.rev), fmtRpCompact, (c, a) => `${fmtRpCompact(c - a)}`],
    ['Skor finansial rata-rata', avgSkor, (v) => (v == null ? '-' : fmtDec1(v)), (c, a) => (c == null || a == null ? '-' : fmtDec1(c - a))]
  ];

  $('compareTableBody').innerHTML = metrics.map(([label, fn, fmt, diffFn]) => {
    const vc = churned.length ? fn(churned) : null;
    const va = active.length ? fn(active) : null;
    const cStr = vc == null ? '-' : fmt(vc);
    const aStr = va == null ? '-' : fmt(va);
    const dStr = vc == null || va == null ? '-' : diffFn(vc, va);
    return `<tr>
      <td><strong>${esc(label)}</strong></td>
      <td class="num">${cStr}</td>
      <td class="num">${aStr}</td>
      <td class="num">${dStr}</td>
    </tr>`;
  }).join('');

  // Upload threshold comparison
  const upLow = rows.filter((x) => x.up < 5);
  const upHigh = rows.filter((x) => x.up >= 5);
  const chLow = sum(upLow, (x) => x.c);
  const chHigh = sum(upHigh, (x) => x.c);
  const rLow = upLow.length ? chLow / upLow.length : 0;
  const rHigh = upHigh.length ? chHigh / upHigh.length : 0;

  $('uploadThresholdBox').innerHTML = `
    <div class="threshold-title">Perbandingan Churn Berdasarkan Batas 5 Kali Upload Mutasi</div>
    <div class="bar-list">
      <div class="bar-row" tabindex="0"
           data-tip-title="Upload < 5 kali"
           data-tip-main="Churn ${fmtPct(rLow)} · ${chLow} dari ${upLow.length} pelanggan"
           data-tip-sub="Pelanggan dengan aktivitas unggah mutasi rendah pada filter aktif">
        <div class="bar-label-wrap"><span class="bar-label">Upload &lt; 5 kali</span><span class="pill-peak">Risiko tinggi</span></div>
        <div class="bar-track"><i class="bar-fill" style="width:${Math.max(rLow * 100, rLow > 0 ? 3 : 0)}%"></i></div>
        <div class="bar-val"><span>${fmtPct(rLow)}</span><small>${chLow} dari ${upLow.length}</small></div>
      </div>
      <div class="bar-row" tabindex="0"
           data-tip-title="Upload ≥ 5 kali"
           data-tip-main="Churn ${fmtPct(rHigh)} · ${chHigh} dari ${upHigh.length} pelanggan"
           data-tip-sub="Pelanggan yang lebih rutin mengunggah mutasi rekening">
        <div class="bar-label-wrap"><span class="bar-label">Upload ≥ 5 kali</span><span class="pill-low">Lebih bertahan</span></div>
        <div class="bar-track"><i class="bar-fill bar-fill-blue" style="width:${Math.max(rHigh * 100, rHigh > 0 ? 3 : 0)}%"></i></div>
        <div class="bar-val"><span>${fmtPct(rHigh)}</span><small>${chHigh} dari ${upHigh.length}</small></div>
      </div>
    </div>
  `;
  bindTooltipTargets($('uploadThresholdBox'));

  // Logistic model factors (computed on full dataset)
  const modelRes = state.model;
  if (!modelRes) {
    $('modelFactors').innerHTML = '<p class="empty-state">Model membutuhkan minimal 20 pelanggan dengan kelas aktif dan churn.</p>';
    $('modelMetrics').innerHTML = '';
    return;
  }

  const coefs = Object.entries(modelRes.koef)
    .map(([key, val]) => ({ key, val, abs: Math.abs(val), meta: FACTOR_META[key] || { label: key, desc: '' } }))
    .sort((a, b) => b.abs - a.abs);

  const maxAbs = Math.max(...coefs.map((c) => c.abs), 0.1);
  $('modelFactors').innerHTML = `<div class="bar-list">` + coefs.map((c) => {
    const isRiskUp = c.val > 0;
    const dirLabel = isRiskUp ? '↑ Naikkan risiko' : '↓ Turunkan risiko';
    const w = (c.abs / maxAbs) * 100;
    return `
      <div class="bar-row" tabindex="0"
           data-tip-title="${esc(c.meta.label)}"
           data-tip-main="Koefisien: ${c.val >= 0 ? '+' : ''}${fmtDec2(c.val)} (${dirLabel})"
           data-tip-sub="${esc(c.meta.desc)}">
        <div class="bar-label-wrap">
          <span class="bar-label">${esc(c.meta.label)}</span>
          <span class="${isRiskUp ? 'pill-peak' : 'pill-low'}">${dirLabel}</span>
        </div>
        <div class="bar-track">
          <i class="bar-fill ${isRiskUp ? '' : 'bar-fill-blue'}" style="width:${Math.max(w, 4)}%"></i>
        </div>
        <div class="bar-val">
          <span>${c.val >= 0 ? '+' : ''}${fmtDec2(c.val)}</span>
        </div>
      </div>
    `;
  }).join('') + `</div>`;
  bindTooltipTargets($('modelFactors'));

  const m = modelRes.model;
  $('modelMetrics').innerHTML = `
    <div class="metric-explain">
      <strong>ROC-AUC: ${fmtDec2(m.roc_auc)}</strong>
      <span>Kemampuan membedakan churn vs aktif (0,50 acak · 1,00 sempurna). Nilai ${fmtDec2(m.roc_auc)} cukup untuk membaca arah faktor.</span>
    </div>
    <div class="metric-explain">
      <strong>Recall: ${fmtPct(m.recall)}</strong>
      <span>Dari seluruh pelanggan yang benar-benar churn, sekitar ${Math.round(m.recall * 100)}% berhasil tertangkap model.</span>
    </div>
    <div class="metric-explain">
      <strong>Presisi: ${fmtPct(m.precision)}</strong>
      <span>Dari semua yang ditandai berisiko oleh model, sekitar ${Math.round(m.precision * 100)}% yang benar-benar churn.</span>
    </div>
    <div class="metric-explain">
      <strong>Akurasi ${fmtPct(m.accuracy)} · F1 ${fmtPct(m.f1)}</strong>
      <span>Evaluasi 5-fold cross-validation pada data simulasi (n=${state.allRows.length}); bukan untuk prediksi individu mutlak.</span>
    </div>
  `;
}

/* ---------- RENDER SECTION 5: PELANGGAN BERISIKO ---------- */
function renderRiskTable(rows) {
  const allRisk = rows
    .filter((x) => x.c === 0 && x.bs === 1)
    .sort((a, b) => (a.end < b.end ? -1 : a.end > b.end ? 1 : 0));

  const highCount = allRisk.filter((x) => x.rs === 'Tinggi').length;
  const medCount = allRisk.filter((x) => x.rs === 'Sedang').length;

  $('riskTabAll').textContent = `Semua (${allRisk.length})`;
  $('riskTabHigh').textContent = `Risiko Tinggi (${highCount})`;
  $('riskTabMed').textContent = `Risiko Sedang (${medCount})`;

  const q = state.riskQuery.trim().toLowerCase();
  const visible = allRisk.filter((x) => {
    if (state.riskTier !== 'all' && x.rs !== state.riskTier) return false;
    if (!q) return true;
    const hay = `${x.n} ${x.k} ${x.pl} ${x.r} ${x.p}`.toLowerCase();
    return hay.includes(q);
  });

  $('riskCounter').textContent = `Menampilkan ${visible.length} dari ${allRisk.length} pelanggan berisiko`;

  if (!visible.length) {
    $('riskTableBody').innerHTML = `<tr><td colspan="7" class="empty-state">Tidak ada pelanggan berisiko yang cocok dengan filter atau pencarian saat ini.</td></tr>`;
    return;
  }

  $('riskTableBody').innerHTML = visible.map((x) => {
    const reasons = [
      /^Trial/.test(x.pl) ? 'Masih trial' : '',
      x.g > 0 ? `Gagal bayar (${x.g}×)` : '',
      x.up < 5 ? 'Upload rendah (< 5)' : ''
    ].filter(Boolean);
    const reasonText = reasons.length ? reasons.join(', ') : 'Berakhir ≤ 14 hari (aktivitas normal)';
    const daysLeft = daysBetween(REF_DATE, x.end);
    const daysLabel = daysLeft === 0 ? 'Hari ini' : `${daysLeft} hari lagi`;
    const isHigh = x.rs === 'Tinggi';

    const tipMain = `Risiko ${x.rs} · Berakhir ${fmtDateShort(x.end)} (${daysLabel})`;
    const tipSub = `Total bayar: ${fmtRpFull(x.rev)} · Metode: ${x.mt} · Daftar: ${fmtDateShort(x.tg)} · Provinsi: ${x.p}`;

    return `
      <tr tabindex="0"
          data-tip-title="${esc(x.n)} (${roleLabel(x.r)})"
          data-tip-main="${esc(tipMain)}"
          data-tip-sub="${esc(tipSub)}">
        <td><strong>${esc(x.n)}</strong><span class="sub-cell">${roleLabel(x.r)} · ${esc(x.p)}</span></td>
        <td>${esc(x.k)}<span class="sub-cell">${esc(x.pl)}</span></td>
        <td class="num">${x.up}×</td>
        <td class="num">${x.sk == null ? '-' : fmtDec1(x.sk)}</td>
        <td>${esc(reasonText)}</td>
        <td class="num"><strong>${fmtDateShort(x.end)}</strong><span class="sub-cell">${daysLabel}</span></td>
        <td><span class="badge-risk ${isHigh ? 'badge-risk-high' : 'badge-risk-med'}">${esc(x.rs)}</span></td>
      </tr>
    `;
  }).join('');

  bindTooltipTargets($('riskTableBody'));
}

/* ---------- RENDER SECTION 6: DYNAMIC INSIGHT & REKOMENDASI ---------- */
function renderInsightsAndRecommendations(rows) {
  const n = rows.length;
  $('insightScopeBadge').textContent = `Cakupan: ${getScopeDescription(n)}`;

  const alertEl = $('smallSampleAlert');
  if (n > 0 && n < 15) {
    alertEl.hidden = false;
    alertEl.textContent = `Perhatian sampel kecil: filter saat ini hanya menyisakan ${n} pelanggan. Persentase dan perbandingan di bawah bersifat indikatif dan mudah berubah oleh 1–2 pelanggan.`;
  } else {
    alertEl.hidden = true;
  }

  if (!n) {
    $('insightList').innerHTML = '<li>Tidak ada pelanggan pada kombinasi filter ini. Ubah atau reset filter untuk melihat temuan.</li>';
    $('recList').innerHTML = '<li><div class="rec-title">Belum ada data</div><div class="rec-body">Reset filter untuk menampilkan rekomendasi berbasis data.</div></li>';
    return;
  }

  const ch = sum(rows, (x) => x.c);
  const trCh = rows.filter((x) => x.jc === 'Trial tidak lanjut').length;
  const pdCh = rows.filter((x) => x.jc === 'Berbayar berhenti').length;
  const atRisk = rows.filter((x) => x.c === 0 && x.bs === 1);
  const riskHigh = atRisk.filter((x) => x.rs === 'Tinggi').length;

  const trialRows = rows.filter((x) => /^Trial/.test(x.pl));
  const premRows = rows.filter((x) => !/^Trial/.test(x.pl));
  const trialRate = trialRows.length ? sum(trialRows, (x) => x.c) / trialRows.length : null;
  const premRate = premRows.length ? sum(premRows, (x) => x.c) / premRows.length : null;

  const upLow = rows.filter((x) => x.up < 5);
  const upHigh = rows.filter((x) => x.up >= 5);
  const upLowRate = upLow.length ? sum(upLow, (x) => x.c) / upLow.length : null;
  const upHighRate = upHigh.length ? sum(upHigh, (x) => x.c) / upHigh.length : null;

  const churned = rows.filter((x) => x.c === 1);
  const active = rows.filter((x) => x.c === 0);

  const stableCats = computeSegmentChurn(rows, (x) => x.k).filter((s) => s.n >= 5);
  const methods = computeSegmentChurn(rows, (x) => x.mt).filter((s) => s.n >= 3);
  const bestMethod = methods.length ? methods[methods.length - 1] : null;
  const worstMethod = methods.length ? methods[0] : null;

  const insights = [];
  insights.push(
    `<strong>Tingkat churn aktual ${fmtPct(ch / n)}</strong> (${ch} dari ${n} pelanggan): terdiri atas ${trCh} pelanggan trial yang tidak lanjut dan ${pdCh} pelanggan berbayar yang berhenti.`
  );

  if (trialRows.length && premRows.length) {
    insights.push(
      `<strong>Trial adalah titik bocor utama:</strong> ${fmtPct(trialRate)} (${sum(trialRows, (x) => x.c)} dari ${trialRows.length}) pelanggan dengan paket terakhir Trial 14 Hari mengalami churn, dibanding ${fmtPct(premRate)} (${sum(premRows, (x) => x.c)} dari ${premRows.length}) pada paket berbayar.`
    );
  }

  if (upLow.length && upHigh.length) {
    insights.push(
      `<strong>Keterlibatan upload mutasi paling membedakan:</strong> kelompok dengan upload &lt; 5 kali mencatat churn ${fmtPct(upLowRate)} (${sum(upLow, (x) => x.c)} dari ${upLow.length}), sedangkan upload ≥ 5 kali hanya ${fmtPct(upHighRate)} (${sum(upHigh, (x) => x.c)} dari ${upHigh.length}).`
    );
  }

  if (stableCats.length >= 2) {
    const topC = stableCats[0];
    const botC = stableCats[stableCats.length - 1];
    insights.push(
      `<strong>Perbedaan antar kategori (sampel ≥ 5):</strong> ${esc(topC.label)} memiliki churn tertinggi sebesar ${fmtPct(topC.rate)} (${topC.ch} dari ${topC.n} pelanggan), sementara ${esc(botC.label)} terendah di ${fmtPct(botC.rate)} (${botC.ch} dari ${botC.n} pelanggan).`
    );
  }

  if (churned.length && active.length) {
    insights.push(
      `<strong>Nilai pelanggan aktif vs churn:</strong> pelanggan aktif rata-rata menyumbang ${fmtRpCompact(avg(active, (x) => x.rev))} dengan ${fmtDec1(avg(active, (x) => x.up))} kali upload, sedangkan pelanggan churn ${fmtRpCompact(avg(churned, (x) => x.rev))} dengan ${fmtDec1(avg(churned, (x) => x.up))} kali upload.`
    );
  }

  if (atRisk.length) {
    insights.push(
      `<strong>Antrean risiko dini (belum churn):</strong> terdapat ${atRisk.length} pelanggan aktif yang berakhir dalam ≤ 14 hari (${riskHigh} berisiko Tinggi) dan masih bisa dihubungi sebelum masa langganan habis.`
    );
  }

  $('insightList').innerHTML = insights.map((t) => `<li>${t}</li>`).join('');

  // Recommendations strictly tied to findings & avoiding causal overreach
  const recs = [];
  if (trialRows.length && sum(trialRows, (x) => x.c) > 0) {
    recs.push({
      title: 'Perbaiki pendampingan konversi di fase Trial',
      body: 'Siapkan pengingat otomatis di hari ke-7 dan ke-12 masa trial beserta ringkasan manfaat laporan kredit atau insentif bulan pertama.',
      evidence: `Dasar temuan: ${sum(trialRows, (x) => x.c)} dari ${trialRows.length} pelanggan trial (${fmtPct(trialRate)}) berhenti sebelum berlangganan.`
    });
  }

  if (upLow.length && upHigh.length && upLowRate > upHighRate) {
    recs.push({
      title: 'Dorong target 5 kali upload mutasi sejak awal pemakaian',
      body: 'Arahkan pengguna baru lewat checklist onboarding dan panduan singkat agar mencoba unggah minimal 5 mutasi di bulan pertama.',
      evidence: `Dasar temuan: keterkaitan kuat pada data, churn upload < 5 kali (${fmtPct(upLowRate)}) lebih tinggi dibanding ≥ 5 kali (${fmtPct(upHighRate)}).`
    });
  }

  if (atRisk.length) {
    recs.push({
      title: `Prioritaskan retensi proaktif untuk ${atRisk.length} pelanggan berisiko`,
      body: `Hubungi terlebih dahulu ${riskHigh} pelanggan berisiko Tinggi sebelum tanggal jatuh tempo (15–29 Des 2026), terutama yang pernah gagal bayar atau masih trial.`,
      evidence: `Dasar temuan: ${atRisk.length} pelanggan aktif pada filter ini berakhir dalam ≤ 14 hari ke depan.`
    });
  }

  if (stableCats.length >= 2 && stableCats[0].rate > 0.25) {
    const topC = stableCats[0];
    recs.push({
      title: `Sesuaikan contoh laporan untuk segmen ${topC.label}`,
      body: `Uji materi edukasi dan contoh laporan keuangan yang relevan dengan pola transaksi usaha ${topC.label}, lalu pantau perubahan konversi dan unggahan mutasinya.`,
      evidence: `Dasar temuan: ${topC.label} memiliki tingkat churn tertinggi (${fmtPct(topC.rate)} · ${topC.ch} dari ${topC.n} pelanggan).`
    });
  }

  if (bestMethod && worstMethod && bestMethod.label !== worstMethod.label) {
    recs.push({
      title: `Evaluasi pengalaman bayar & prioritaskan opsi ${bestMethod.label}`,
      body: `Karena metode pembayaran bersifat terkait (bukan otomatis sebab-akibat), uji penempatan ${bestMethod.label} sebagai opsi utama disertai pengingat tagihan sebelum jatuh tempo.`,
      evidence: `Dasar temuan: ${bestMethod.label} mencatat churn terendah (${fmtPct(bestMethod.rate)} · ${bestMethod.ch} dari ${bestMethod.n}), dibanding ${worstMethod.label} (${fmtPct(worstMethod.rate)} · ${worstMethod.ch} dari ${worstMethod.n}).`
    });
  }

  if (!recs.length) {
    recs.push({
      title: 'Pertahankan keterlibatan dan pantau jadwal jatuh tempo',
      body: 'Pada segmen yang tersaring saat ini tidak muncul churn tinggi. Lanjutkan pemantauan upload mutasi rutin dan perpanjangan langganan.',
      evidence: `Dasar temuan: churn aktual pada filter ini ${fmtPct(ch / n)} (${ch} dari ${n} pelanggan).`
    });
  }

  $('recList').innerHTML = recs.map((r) => `
    <li>
      <div class="rec-title">${esc(r.title)}</div>
      <div class="rec-body">${esc(r.body)}</div>
      <div class="rec-evidence">${esc(r.evidence)}</div>
    </li>
  `).join('');
}

/* ---------- MASTER RENDER ---------- */
function renderAll() {
  const filtered = getFilteredRows();
  renderActiveFilterChips(filtered.length);
  renderSummary(filtered);
  renderMonthlyTrends(filtered);
  renderSegments(filtered);
  renderFactorsAndModel(filtered);
  renderRiskTable(filtered);
  renderInsightsAndRecommendations(filtered);
}

/* ---------- DATA LOADING ---------- */
function applyLoadedRows(rows, sourceLabel) {
  state.allRows = rows;
  state.sourceLabel = sourceLabel;
  state.model = runModel(rows);

  const monthKeys = [...new Set(rows.flatMap((r) => Object.keys(r.rm || {})))].sort();
  state.months = monthKeys.length ? monthKeys : MONTHS_2026;

  $('dataSourceBadge').textContent = `${sourceLabel} · ${rows.length} plg`;
  populateFilterOptions();
  syncSelectsFromState();
  renderAll();
}

async function fetchFirstAvailable(paths) {
  for (const p of paths) {
    try {
      const res = await fetch(p, { cache: 'no-store' });
      if (res.ok) return await res.text();
    } catch (_) {
      // Ignore CORS/file:// errors and try next path or fallback
    }
  }
  return null;
}

async function initData() {
  const dataTxt = await fetchFirstAvailable([
    '../2_Dataset_Olahan/Dataset_Churn_Olahan.csv',
    'Dataset_Churn_Olahan.csv'
  ]);
  if (dataTxt) {
    const trxTxt = await fetchFirstAvailable([
      '../1_Dataset_Awal/transaksi_dan_langganan.csv',
      'transaksi_dan_langganan.csv'
    ]);
    try {
      const rows = buildRowsFromCSV(parseCSV(dataTxt), trxTxt ? parseCSV(trxTxt) : []);
      if (rows.length) {
        applyLoadedRows(rows, 'Live CSV');
        return;
      }
    } catch (_) {
      // Fall back to embedded payload
    }
  }
  applyLoadedRows(FALLBACK_PAYLOAD.rows, 'Data simulasi bawaan');
}

/* ---------- EVENT BINDINGS ---------- */
function bindEvents() {
  const filterMap = [
    ['filterQuarter', 'quarter'],
    ['filterRole', 'role'],
    ['filterCategory', 'category'],
    ['filterPlan', 'plan'],
    ['filterStatus', 'status']
  ];
  filterMap.forEach(([id, key]) => {
    $(id).addEventListener('change', (e) => {
      state.filters[key] = e.target.value;
      renderAll();
    });
  });

  $('btnResetFilters').addEventListener('click', () => {
    state.filters = { quarter: '', role: '', category: '', plan: '', status: '' };
    syncSelectsFromState();
    renderAll();
  });

  $('toggleSmallSegments').addEventListener('change', (e) => {
    state.showSmallSegments = e.target.checked;
    renderSegments(getFilteredRows());
  });

  document.querySelectorAll('.risk-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.risk-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.riskTier = btn.getAttribute('data-risk') || 'all';
      renderRiskTable(getFilteredRows());
    });
  });

  $('riskSearch').addEventListener('input', (e) => {
    state.riskQuery = e.target.value;
    renderRiskTable(getFilteredRows());
  });

  // Upload panel toggle
  $('btnToggleUpload').addEventListener('click', () => {
    const panel = $('uploadPanel');
    const willOpen = panel.hidden;
    panel.hidden = !willOpen;
    $('btnToggleUpload').setAttribute('aria-expanded', String(willOpen));
  });

  $('btnUseFallback').addEventListener('click', () => {
    applyLoadedRows(FALLBACK_PAYLOAD.rows, 'Data simulasi bawaan');
    $('uploadStatus').textContent = 'Menggunakan data simulasi bawaan (99 pelanggan).';
  });

  $('csvFileInput').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    const findFile = (name) => files.find((f) => f.name.toLowerCase() === name.toLowerCase());
    const mainFile = findFile('Dataset_Churn_Olahan.csv') || files.find((f) => /churn/i.test(f.name)) || files[0];
    if (!mainFile) return;

    const trxFile = findFile('transaksi_dan_langganan.csv') || files.find((f) => /transaksi/i.test(f.name));
    try {
      const dataTxt = await mainFile.text();
      const trxTxt = trxFile ? await trxFile.text() : null;
      const rows = buildRowsFromCSV(parseCSV(dataTxt), trxTxt ? parseCSV(trxTxt) : []);
      if (!rows.length) throw new Error('File CSV tidak berisi baris data.');
      applyLoadedRows(rows, `CSV unggahan (${mainFile.name})`);
      $('uploadStatus').textContent = `Berhasil memuat ${rows.length} baris dari ${mainFile.name}${trxFile ? ' + ' + trxFile.name : ''}.`;
    } catch (err) {
      $('uploadStatus').textContent = `Gagal membaca CSV: ${err.message}`;
    }
  });

  // Halaman dashboard: tampilkan satu bagian pada satu waktu, hash tetap bisa dibagikan.
  const navLinks = Array.from(document.querySelectorAll('.nav-pill'));
  const sections = Array.from(document.querySelectorAll('.dash-section'));
  const showSection = (id, updateHistory = false) => {
    const targetId = sections.some((section) => section.id === id) ? id : 'ringkasan';
    sections.forEach((section) => { section.hidden = section.id !== targetId; });
    navLinks.forEach((link) => {
      const selected = link.getAttribute('href') === `#${targetId}`;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (updateHistory) history.pushState(null, '', `#${targetId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      showSection(link.hash.slice(1), true);
    });
  });
  window.addEventListener('popstate', () => showSection(location.hash.slice(1)));
  showSection(location.hash.slice(1));
}

bindEvents();
initData();

