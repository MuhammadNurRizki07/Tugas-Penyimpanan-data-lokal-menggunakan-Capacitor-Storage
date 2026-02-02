import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root'
})
export class DataMahasiswaService {

  private KEY = 'data_mahasiswa';

  async getData() {
    const { value } = await Preferences.get({ key: this.KEY });
    return value ? JSON.parse(value) : [];
  }

  async tambahData(mahasiswa: any) {
    const data = await this.getData();
    const newMahasiswa = {
      id: Date.now(),
      nim: mahasiswa.nim ?? '',
      nama: mahasiswa.nama ?? '',
      jurusan: mahasiswa.jurusan ?? '',
      umur: mahasiswa.umur ?? null,
      alamat: mahasiswa.alamat ?? '',
      foto: mahasiswa.foto ?? ''
    };

    data.push(newMahasiswa);

    await Preferences.set({
      key: this.KEY,
      value: JSON.stringify(data)
    });

    return newMahasiswa;
  }

  async hapusData(id: number) {
    const data = await this.getData();
    const hasil = data.filter((m: any) => m.id !== id);

    await Preferences.set({
      key: this.KEY,
      value: JSON.stringify(hasil)
    });
  }

  async ubahData(id: number, mahasiswa: any) {
    const data = await this.getData();
    const index = data.findIndex((m: any) => m.id === id);
    if (index > -1) {
      data[index] = {
        ...data[index],
        ...mahasiswa,
        id
      };
      await Preferences.set({
        key: this.KEY,
        value: JSON.stringify(data)
      });
      return data[index];
    }
    return null;
  }

  // Alias matching assignment: updateData expects an object with id
  async updateData(dataBaru: any) {
    const data = await this.getData();
    const index = data.findIndex((m: any) => m.id === dataBaru.id);
    if (index > -1) {
      data[index] = {
        ...data[index],
        ...dataBaru,
        id: dataBaru.id
      };
      await Preferences.set({
        key: this.KEY,
        value: JSON.stringify(data)
      });
      return data[index];
    }
    return null;
  }
}
