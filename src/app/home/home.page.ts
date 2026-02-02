import { Component, OnInit } from '@angular/core';
import { IonicModule, AlertController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { DataMahasiswaService } from '../services/data-mahasiswa';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    IonicModule,
    FormsModule,
    CommonModule
  ],
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements OnInit {

  mahasiswa: any = {
    id: null,
    nim: '',
    nama: '',
    jurusan: '',
    umur: null,
    alamat: '',
    foto: ''
  };

  dataMahasiswa: any[] = [];
  isSubmitted = false;
  editingId: number | null = null;
  searchTerm: string = '';

  jurusanList = [
    'Teknik Informatika',
    'Sistem Informasi',
    'Teknik Elektro',
    'Manajemen'
  ];

  constructor(
    private dataService: DataMahasiswaService,
    private alertCtrl: AlertController
  ) {}

  async ngOnInit() {
    this.dataMahasiswa = await this.dataService.getData();
  }

  async simpanData() {
    this.isSubmitted = true;

    if (!this.mahasiswa.nim || !this.mahasiswa.nama || !this.mahasiswa.jurusan) {
      return;
    }

    if (this.editingId != null) {
      await this.dataService.ubahData(this.editingId, {
        nim: this.mahasiswa.nim,
        nama: this.mahasiswa.nama,
        jurusan: this.mahasiswa.jurusan,
        umur: this.mahasiswa.umur,
        alamat: this.mahasiswa.alamat,
        foto: this.mahasiswa.foto ?? ''
      });
      this.editingId = null;
    } else {
      await this.dataService.tambahData({
        nim: this.mahasiswa.nim,
        nama: this.mahasiswa.nama,
        jurusan: this.mahasiswa.jurusan,
        umur: this.mahasiswa.umur,
        alamat: this.mahasiswa.alamat,
        foto: this.mahasiswa.foto ?? ''
      });
    }

    this.dataMahasiswa = await this.dataService.getData();

    this.mahasiswa = {
      id: null,
      nim: '',
      nama: '',
      jurusan: '',
      umur: null,
      alamat: '',
      foto: ''
    };

    this.isSubmitted = false;
  }

  edit(id: number) {
    const m = this.dataMahasiswa.find(d => d.id === id);
    if (m) {
      this.mahasiswa = { ...m };
      this.editingId = id;
      this.isSubmitted = false;
      // scroll to top to show the form
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    }
  }

  cancelEdit() {
    this.editingId = null;
    this.mahasiswa = {
      id: null,
      nim: '',
      nama: '',
      jurusan: '',
      umur: null,
      alamat: '',
      foto: ''
    };
    this.isSubmitted = false;
  }

  async hapus(id: number) {
    await this.hapusData(id);
  }

  async hapusData(id: number) {
    await this.dataService.hapusData(id);
    this.dataMahasiswa = await this.dataService.getData();
  }

  async confirmDelete(id: number) {
    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi',
      message: 'Apakah Anda yakin ingin menghapus data ini?',
      buttons: [
        {
          text: 'Tidak',
          role: 'cancel'
        },
        {
          text: 'Ya',
          handler: async () => {
            await this.hapusData(id);
          }
        }
      ]
    });

    await alert.present();
  }

  onFileSelected(event: any) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.mahasiswa.foto = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removePhoto() {
    this.mahasiswa.foto = '';
  }

  filteredData() {
    const term = this.searchTerm?.trim().toLowerCase();
    if (!term) return this.dataMahasiswa;
    return this.dataMahasiswa.filter(m => {
      return (m.nama || '').toLowerCase().includes(term) ||
             (m.nim || '').toLowerCase().includes(term) ||
             (m.jurusan || '').toLowerCase().includes(term);
    });
  }

  async editAlert(mhs: any) {
    const alert = await this.alertCtrl.create({
      header: 'Edit Mahasiswa',
      inputs: [
        {
          name: 'nim',
          type: 'text',
          placeholder: 'NIM',
          value: mhs.nim
        },
        {
          name: 'nama',
          type: 'text',
          placeholder: 'Nama',
          value: mhs.nama
        },
        {
          name: 'jurusan',
          type: 'text',
          placeholder: 'Jurusan',
          value: mhs.jurusan
        },
        {
          name: 'umur',
          type: 'number',
          placeholder: 'Umur',
          value: mhs.umur
        },
        {
          name: 'alamat',
          type: 'textarea',
          placeholder: 'Alamat',
          value: mhs.alamat
        }
      ],
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Simpan',
          handler: async (data) => {
            const updated = {
              ...mhs,
              nim: data.nim,
              nama: data.nama,
              jurusan: data.jurusan,
              umur: data.umur ? Number(data.umur) : null,
              alamat: data.alamat
            };

            await this.dataService.updateData(updated);
            this.dataMahasiswa = await this.dataService.getData();
          }
        }
      ]
    });

    await alert.present();
  }
}
