
const dummyData = {
  upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
  kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
  stok: [
    {
      id: 1, kode: "EKMA4116", judul: "Pengantar Manajemen", kategori: "MK Wajib",
      upbjj: "Jakarta", lokasiRak: "R1-A3", harga: 65000, qty: 28, safety: 20,
      catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
    },
    {
      id: 2, kode: "EKMA4115", judul: "Pengantar Akuntansi", kategori: "MK Wajib",
      upbjj: "Jakarta", lokasiRak: "R1-A4", harga: 60000, qty: 7, safety: 15,
      catatanHTML: "<strong>Cover baru</strong>"
    },
    {
      id: 3, kode: "BIOL4201", judul: "Biologi Umum (Praktikum)", kategori: "Praktikum",
      upbjj: "Surabaya", lokasiRak: "R3-B2", harga: 80000, qty: 12, safety: 10,
      catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
    },
    {
      id: 4, kode: "FISIP4001", judul: "Dasar-Dasar Sosiologi", kategori: "MK Pilihan",
      upbjj: "Makassar", lokasiRak: "R2-C1", harga: 55000, qty: 2, safety: 8,
      catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
    },
    {
      id: 5, kode: "HUKM4101", judul: "Pengantar Hukum Indonesia", kategori: "MK Wajib",
      upbjj: "Denpasar", lokasiRak: "R4-D1", harga: 70000, qty: 0, safety: 5,
      catatanHTML: "Stok sudah habis. Peringatan merah."
    }
  ],
};


var stokApp = new Vue ({
  el: '#stok-app',
  data: {
    // Data Aplikasi
    dataStok: dummyData.stok,
    upbjjList: dummyData.upbjjList,
    kategoriList: dummyData.kategoriList,

    // Filter berdasarkan dummy data nya
    filterUpbjj: '', 
    filterKategori: '', 
    filterReorder: false, 
    sortBy: 'judul', 
    sortDirection: 1, 

    // Data Form Tambah atau Edit
    showAddForm: false,
    newItem: {
      kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '',
      harga: 0, qty: 0, safety: 0, catatanHTML: ''
    },
    isEditing: false, 
    editingItem: null, 
  },

  // menghitung hasil menggunakan computed property
  computed: {
    filteredAndSortedStok() {
      let filtered = this.dataStok;

      if (this.filterUpbjj) {
        filtered = filtered.filter(item => item.upbjj === this.filterUpbjj);
      }

      if (this.filterKategori && this.filterUpbjj) {
        filtered = filtered.filter(item => item.kategori === this.filterKategori);
      }

      if (this.filterReorder) {
        filtered = filtered.filter(item => item.qty < item.safety || item.qty === 0);
      }

      return filtered.sort((a, b) => {
        const valA = a[this.sortBy];
        const valB = b[this.sortBy];

        if (valA < valB) return -1 * this.sortDirection;
        if (valA > valB) return 1 * this.sortDirection;
        return 0;
      });
    },

    showKategoriFilter() {
      return !!this.filterUpbjj;
    }
  },

  watch: {
    filterUpbjj(newValue, oldValue) {
      if (newValue !== oldValue) {

        this.filterKategori = '';
        console.log(`[Watcher 1] Filter UT-Daerah berubah menjadi: ${newValue}. Filter Kategori di-reset.`);
      }
    },

    filterReorder(newValue) {
      if (newValue) {
        console.log('[Watcher 2] Mode Filter Re-order (Stock Rendah) AKTIF.');
      } else {
        console.log('[Watcher 2] Mode Filter Re-order (Stock Rendah) NONAKTIF.');
      }
    }
  },

  methods: {
    getStokStatus(qty, safety) {
      if (qty === 0) return { text: 'Kosong', class: 'text-white bg-red-500', symbol: '❌' };
      if (qty < safety) return { text: 'Menipis', class: 'text-white bg-orange-500', symbol: '⚠️' };
      return { text: 'Aman', class: 'text-white bg-green-500', symbol: '✅' };
    },

    //  mengubah arah sorting
    changeSort(field) {
      if (this.sortBy === field) {
        this.sortDirection = this.sortDirection * -1; 
      } else {
        this.sortBy = field;
        this.sortDirection = 1; 
      }
    },

    //  untuk reset semua filter
    resetFilters() {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterReorder = false;
      this.sortBy = 'judul';
      this.sortDirection = 1;
      console.log('Filter telah di-reset.');
    },

    //  edit
    startEdit(item) {
      this.isEditing = true;
      this.editingItem = JSON.parse(JSON.stringify(item));
    },

    // menyimpan perubahan edit
    saveEdit() {
      if (!this.editingItem.kode || !this.editingItem.judul) {
        alert('Validasi: Kode dan Judul tidak boleh kosong.');
        return;
      }

      const index = this.dataStok.findIndex(item => item.id === this.editingItem.id);
      if (index !== -1) {
        
        this.dataStok.splice(index, 1, this.editingItem);

        console.log(`Item dengan ID ${this.editingItem.id} berhasil diupdate.`);
      }
      this.cancelEdit();
    },

    // Membatalkan mode edit
    cancelEdit() {
      this.isEditing = false;
      this.editingItem = null;
    },

    // Metode untuk menambahkan item baru
    addNewItem() {
      if (!this.newItem.kode || !this.newItem.judul || !this.newItem.upbjj || !this.newItem.kategori) {
        alert('Validasi: Mohon isi semua field (Kode, Judul, Kategori, UT-Daerah).');
        return;
      }

      const newId = this.dataStok.length > 0 ? Math.max(...this.dataStok.map(i => i.id)) + 1 : 1;
      const itemToAdd = {
        ...this.newItem,
        id: newId,
        harga: Number(this.newItem.harga),
        qty: Number(this.newItem.qty),
        safety: Number(this.newItem.safety),
      };

      this.dataStok.push(itemToAdd);

      // Reset form
      this.newItem = {
        kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '',
        harga: 0, qty: 0, safety: 0, catatanHTML: ''
      };
      this.showAddForm = false;
      console.log(`Item baru (${itemToAdd.kode}) berhasil ditambahkan.`);
    }
  },

  created() {
    this.dataStok = this.dataStok.map((item, index) => ({
      id: item.id || index + 1,
      ...item
    }));
  }
});