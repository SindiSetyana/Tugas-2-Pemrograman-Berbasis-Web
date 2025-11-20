const dummyDataTracking = {
  pengirimanList: [
    { kode: "REG", nama: "JNE Reguler (3-5 hari)" },
    { kode: "EXP", nama: "JNE Express (1-2 hari)" }
  ],
  paket: [
    { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116 - Pengantar Manajemen", "EKMA4115 - Pengantar Akuntansi"], harga: 120000 },
    { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201 - Biologi Umum", "FISIP4001 - Dasar Sosiologi"], harga: 140000 }
  ],
  tracking: {
    "DO2025-0001": {
      nim: "123456789",
      nama: "Rina Wulandari",
      status: "Dalam Perjalanan",
      ekspedisi: "JNE Reguler (3-5 hari)",
      tanggalKirim: "2025-08-25",
      paketKode: "PAKET-UT-001", total: 120000,
      perjalanan: [
        { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
        { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
        { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" }
      ]
    }
  }
};


var trackingApp = new Vue({
  el: '#tracking-app',
  data: {
    // Data List
    paketList: dummyDataTracking.paket,
    ekspedisiList: dummyDataTracking.pengirimanList,
    trackingData: dummyDataTracking.tracking,

    // Form Input DO Baru
    newDO: {
      nim: '',
      nama: '',
      ekspedisiKode: '',
      paketKode: '', 
      tanggalKirim: new Date().toISOString().substring(0, 10),
    },

    searchDONumber: '',
    searchResult: null,
  },

  computed: {
    selectedPaketDetail() {
      return this.paketList.find(p => p.kode === this.newDO.paketKode);
    },

    totalHarga() {
      return this.selectedPaketDetail ? this.selectedPaketDetail.harga : 0;
    },

    nextDONumber() {
      const year = new Date().getFullYear();
      const doKeys = Object.keys(this.trackingData);

      const currentYearDOs = doKeys.filter(key => key.startsWith(`DO${year}`));
      let maxSequence = 0;

      if (currentYearDOs.length > 0) {
        maxSequence = currentYearDOs.reduce((max, key) => {
          const sequencePart = key.split('-')[1];
          const sequenceNum = parseInt(sequencePart, 10);
          return Math.max(max, sequenceNum);
        }, 0);
      }

      const nextSequence = String(maxSequence + 1).padStart(4, '0');
      return `DO${year}-${nextSequence}`;
    },

    // Mengambil nama ekspedisi lengkap
    ekspedisiNama() {
      const ekspedisi = this.ekspedisiList.find(e => e.kode === this.newDO.ekspedisiKode);
      return ekspedisi ? ekspedisi.nama : '';
    }
  },

  watch: {
    searchDONumber(newValue) {
      if (newValue && newValue.length > 3) {
        console.log(`[Watcher 1] Melakukan pencarian DO: ${newValue}`);
        if (this.searchTimeout) clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
          this.searchDO();
        }, 500);
      } else if (!newValue) {
        this.searchResult = null; 
      }
    },

    'newDO.paketKode'(newValue) {
      const detail = this.selectedPaketDetail;
      if (detail) {
        console.log(`[Watcher 2] Paket DO berubah menjadi: ${detail.nama} (Harga: ${detail.harga})`);
      } else {
        console.log('[Watcher 2] Paket DO di-reset.');
      }
    }
  },

  methods: {
    // Metode untuk menambah DO baru
    addDeliveryOrder() {
      if (!this.newDO.nim || !this.newDO.nama || !this.newDO.ekspedisiKode || !this.newDO.paketKode) {
        alert('Validasi: Semua field wajib diisi (NIM, Nama, Ekspedisi, Paket).');
        return;
      }

      const newDONum = this.nextDONumber;

      const newTrackingEntry = {
        nim: this.newDO.nim,
        nama: this.newDO.nama,
        status: "Diproses", 
        ekspedisi: this.ekspedisiNama,
        tanggalKirim: this.newDO.tanggalKirim,
        paketKode: this.newDO.paketKode,
        total: this.totalHarga,
        perjalanan: [
          { waktu: new Date().toLocaleString('id-ID'), keterangan: `DO Dibuat: ${newDONum}` }
        ]
      };

     
      this.$set(this.trackingData, newDONum, newTrackingEntry);

      // Tampilkan hasil DO yang baru dibuat
      this.searchDONumber = newDONum;
      this.searchDO();

      // Reset form
      this.newDO.nim = '';
      this.newDO.nama = '';
      this.newDO.ekspedisiKode = '';
      this.newDO.paketKode = '';
      this.newDO.tanggalKirim = new Date().toISOString().substring(0, 10);

      alert(`Delivery Order Baru Berhasil Ditambahkan! Nomor DO: ${newDONum}`);
      console.log(`Delivery Order Baru Berhasil Ditambahkan: ${newDONum}`);
    },

    // Metode untuk mencari DO
    searchDO() {
      const result = this.trackingData[this.searchDONumber];
      if (result) {
        this.searchResult = result;
        console.log(`DO ${this.searchDONumber} ditemukan.`);
      } else {
        this.searchResult = { error: `Nomor DO "${this.searchDONumber}" tidak ditemukan atau belum terdaftar.` };
        console.log(`DO ${this.searchDONumber} tidak ditemukan.`);
      }
    },

    // Metode untuk menampilkan label status (v-bind class)
    getStatusClass(status) {
      switch (status) {
        case 'Diproses':
          return 'bg-blue-200 text-blue-800';
        case 'Dalam Perjalanan':
          return 'bg-yellow-200 text-yellow-800';
        case 'Terkirim':
          return 'bg-green-200 text-green-800';
        default:
          return 'bg-gray-200 text-gray-800';
      }
    }
  }
});