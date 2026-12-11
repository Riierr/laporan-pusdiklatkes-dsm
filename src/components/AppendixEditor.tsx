import React, { useState } from 'react';
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react';
import {
  AppendixDividerItem,
  BeritaAcaraData,
  MAX_PHOTOS_PER_SKILL,
  ParticipantScoreRow,
  TrainingReportData,
} from '../types/report';
import { createDefaultParticipantScores } from '../utils/reportPreset';
import { generateId } from '../utils/sampleData';
import { PhotoSlotUploader } from './TrainingExecutionEditor';

interface AppendixEditorProps {
  data: TrainingReportData;
  onChange: (patch: Partial<TrainingReportData>) => void;
  onError: (msg: string) => void;
}

type AppendixSubTab = 'penyekat' | 'nilai' | 'berita';

export const AppendixEditor: React.FC<AppendixEditorProps> = ({ data, onChange, onError }) => {
  const [subTab, setSubTab] = useState<AppendixSubTab>('penyekat');
  const [bulkText, setBulkText] = useState('');
  const [showBulkBox, setShowBulkBox] = useState(false);

  const updateDivider = (id: string, patch: Partial<AppendixDividerItem>) => {
    onChange({
      lampiranDividers: data.lampiranDividers.map((d) =>
        d.id === id ? { ...d, ...patch } : d
      ),
    });
  };

  const updateScore = (id: string, patch: Partial<ParticipantScoreRow>) => {
    onChange({
      pesertaNilaiList: data.pesertaNilaiList.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    });
  };

  const updateBerita = (patch: Partial<BeritaAcaraData>) => {
    onChange({
      beritaAcara: { ...data.beritaAcara, ...patch },
    });
  };

  const handleParseBulkScores = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: ParticipantScoreRow[] = lines.map((line) => {
      const cols = line.includes('\t') ? line.split('\t') : line.split(';');
      const cleaned = cols.map((c) => c.trim());
      // Jika kolom pertama berupa nomor urut angka saja, geser 1 kolom
      const offset = /^\d+$/.test(cleaned[0] ?? '') && cleaned.length >= 3 ? 1 : 0;
      return {
        id: generateId('ps'),
        nama: cleaned[offset] || 'PESERTA',
        kemajuan: cleaned[offset + 1] || '100',
        nilaiPreTest: cleaned[offset + 2] || '0',
        penilaianPraktik: cleaned[offset + 3] || '0',
        nilaiFinalQuiz: cleaned[offset + 4] || '0',
        nilaiAkhir: cleaned[offset + 5] || '0',
        statusKelulusan: cleaned[offset + 6] || 'Lulus',
      };
    });

    onChange({ pesertaNilaiList: [...data.pesertaNilaiList, ...parsed] });
    setBulkText('');
    setShowBulkBox(false);
  };

  return (
    <div>
      <div className="field">
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <input
            type="checkbox"
            checked={data.tampilkanLampiran}
            onChange={(e) => onChange({ tampilkanLampiran: e.target.checked })}
          />
          <span>Tampilkan Bagian Lampiran-Lampiran di Dokumen</span>
        </label>
      </div>

      {data.tampilkanLampiran && (
        <>
          <div
            className="st-subtabs"
            style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
          >
            <button
              type="button"
              className={`st-subtab-btn${subTab === 'penyekat' ? ' is-active' : ''}`}
              onClick={() => setSubTab('penyekat')}
            >
              Penyekat ({data.lampiranDividers.filter((d) => d.enabled).length})
            </button>
            <button
              type="button"
              className={`st-subtab-btn${subTab === 'nilai' ? ' is-active' : ''}`}
              onClick={() => setSubTab('nilai')}
            >
              Nilai Peserta ({data.pesertaNilaiList.length})
            </button>
            <button
              type="button"
              className={`st-subtab-btn${subTab === 'berita' ? ' is-active' : ''}`}
              onClick={() => setSubTab('berita')}
            >
              Berita Acara &amp; Penutup
            </button>
          </div>

          {subTab === 'penyekat' && (
            <div>
              <div className="skill-toolbar-head" style={{ marginBottom: 12 }}>
                <h2 className="editor-section-title" style={{ margin: 0 }}>
                  Halaman Penyekat Lampiran
                </h2>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    onChange({
                      lampiranDividers: [
                        ...data.lampiranDividers,
                        {
                          id: generateId('div'),
                          judulDaftar: 'Lampiran Tambahan',
                          judulHalaman: 'LAMPIRAN\nDOKUMEN TAMBAHAN',
                          subJudulHalaman: '',
                          enabled: true,
                          photos: [],
                          photoCaption: '',
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} />
                  <span>Tambah Penyekat</span>
                </button>
              </div>
              <p className="field-hint" style={{ marginTop: -6, marginBottom: 12 }}>
                Setiap penyekat otomatis masuk ke Daftar Lampiran dengan nomor halamannya. Anda
                juga dapat menyisipkan maksimal {MAX_PHOTOS_PER_SKILL} foto (mis. Rapat Persiapan).
              </p>

              <div className="appendix-list-flat">
                {data.lampiranDividers.map((div) => (
                  <div key={div.id} className="appendix-row-flat">
                    <div className="rundown-row-head">
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                        <input
                          type="checkbox"
                          checked={div.enabled}
                          onChange={(e) =>
                            updateDivider(div.id, { enabled: e.target.checked })
                          }
                        />
                        <span>{div.judulDaftar || 'Lampiran'}</span>
                      </label>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-ghost"
                        aria-label={`Hapus penyekat ${div.judulDaftar || 'lampiran'}`}
                        onClick={() =>
                          onChange({
                            lampiranDividers: data.lampiranDividers.filter(
                              (d) => d.id !== div.id
                            ),
                          })
                        }
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>

                    {div.enabled && (
                      <>
                        <div className="field" style={{ marginBottom: 4 }}>
                          <label className="field-label" htmlFor={`div-daftar-${div.id}`}>
                            Judul di Daftar Lampiran
                          </label>
                          <input
                            id={`div-daftar-${div.id}`}
                            type="text"
                            className="input"
                            value={div.judulDaftar}
                            onChange={(e) =>
                              updateDivider(div.id, { judulDaftar: e.target.value })
                            }
                          />
                        </div>
                        <div className="field" style={{ marginBottom: 4 }}>
                          <label className="field-label" htmlFor={`div-halaman-${div.id}`}>
                            Judul di Halaman Penyekat
                          </label>
                          <textarea
                            id={`div-halaman-${div.id}`}
                            className="textarea"
                            style={{ minHeight: 60 }}
                            value={div.judulHalaman}
                            onChange={(e) =>
                              updateDivider(div.id, { judulHalaman: e.target.value })
                            }
                          />
                        </div>
                        <PhotoSlotUploader
                          label="Foto Halaman Lampiran Ini (Opsional)"
                          photos={div.photos}
                          maxPhotos={MAX_PHOTOS_PER_SKILL}
                          onChange={(photos) =>
                            updateDivider(div.id, {
                              photos: photos.slice(0, MAX_PHOTOS_PER_SKILL),
                            })
                          }
                          onError={onError}
                        />
                        {div.photos.length > 0 && (
                          <input
                            type="text"
                            className="input"
                            value={div.photoCaption}
                            onChange={(e) =>
                              updateDivider(div.id, { photoCaption: e.target.value })
                            }
                            placeholder="Keterangan foto (misal: (Rapat Persiapan))"
                          />
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'nilai' && (
            <div>
              <div className="field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={data.tampilkanTabelNilai}
                    onChange={(e) => onChange({ tampilkanTabelNilai: e.target.checked })}
                  />
                  <span>Tampilkan Lampiran Data Peserta &amp; Hasil Pembelajaran</span>
                </label>
              </div>

              {data.tampilkanTabelNilai && (
                <>
                  <div className="field">
                    <label className="field-label">Judul Penyekat Tabel Nilai</label>
                    <textarea
                      className="textarea"
                      style={{ minHeight: 56 }}
                      value={data.pesertaNilaiTitle}
                      onChange={(e) => onChange({ pesertaNilaiTitle: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() =>
                        onChange({
                          pesertaNilaiList: [
                            ...data.pesertaNilaiList,
                            {
                              id: generateId('ps'),
                              nama: '',
                              kemajuan: '100',
                              nilaiPreTest: '70,00',
                              penilaianPraktik: '90,00',
                              nilaiFinalQuiz: '84,00',
                              nilaiAkhir: '88,00',
                              statusKelulusan: 'Lulus',
                            },
                          ],
                        })
                      }
                    >
                      <Plus size={14} />
                      <span>Tambah Peserta</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setShowBulkBox((v) => !v)}
                    >
                      <FileSpreadsheet size={14} />
                      <span>Tempel dari Excel</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-soft"
                      onClick={() =>
                        onChange({ pesertaNilaiList: createDefaultParticipantScores() })
                      }
                    >
                      Muat Contoh Data
                    </button>
                    {data.pesertaNilaiList.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-ghost"
                        onClick={() => onChange({ pesertaNilaiList: [] })}
                      >
                        Kosongkan
                      </button>
                    )}
                  </div>

                  {showBulkBox && (
                    <div className="rundown-row" style={{ marginBottom: 12 }}>
                      <span className="field-hint">
                        Tempel baris dari Excel (pisahkan kolom dengan Tab atau titik koma `;`):{' '}
                        <code>Nama ; Kemajuan ; PreTest ; Praktik ; FinalQuiz ; Akhir ; Status</code>
                      </span>
                      <textarea
                        className="textarea"
                        value={bulkText}
                        onChange={(e) => setBulkText(e.target.value)}
                        placeholder={'MAWARDI\t100\t20,00\t85,00\t80,00\t86,60\tLulus'}
                      />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={handleParseBulkScores}
                        >
                          Tambahkan Baris
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setShowBulkBox(false)}
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="appendix-list-flat">
                    {data.pesertaNilaiList.map((row, idx) => (
                      <div key={row.id} className="appendix-row-flat">
                        <div className="rundown-row-head">
                          <span className="field-hint mono-count">
                            Peserta #{String(idx + 1).padStart(2, '0')}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-ghost"
                            aria-label={`Hapus peserta #${idx + 1}`}
                            onClick={() =>
                              onChange({
                                pesertaNilaiList: data.pesertaNilaiList.filter(
                                  (r) => r.id !== row.id
                                ),
                              })
                            }
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                        <input
                          type="text"
                          className="input"
                          aria-label={`Nama lengkap peserta #${idx + 1}`}
                          value={row.nama}
                          onChange={(e) => updateScore(row.id, { nama: e.target.value })}
                          placeholder="Nama Lengkap Peserta"
                        />
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                            gap: 6,
                          }}
                        >
                          <input
                            type="text"
                            className="input"
                            aria-label={`Kemajuan peserta #${idx + 1} (%)`}
                            value={row.kemajuan}
                            onChange={(e) => updateScore(row.id, { kemajuan: e.target.value })}
                            placeholder="Kemajuan (%)"
                            title="Kemajuan (%)"
                          />
                          <input
                            type="text"
                            className="input"
                            aria-label={`Nilai Pre Test peserta #${idx + 1}`}
                            value={row.nilaiPreTest}
                            onChange={(e) =>
                              updateScore(row.id, { nilaiPreTest: e.target.value })
                            }
                            placeholder="Pre Test"
                            title="Nilai Kuis Pre Test"
                          />
                          <input
                            type="text"
                            className="input"
                            aria-label={`Penilaian Praktik peserta #${idx + 1}`}
                            value={row.penilaianPraktik}
                            onChange={(e) =>
                              updateScore(row.id, { penilaianPraktik: e.target.value })
                            }
                            placeholder="Praktik"
                            title="Penilaian Praktik"
                          />
                          <input
                            type="text"
                            className="input"
                            aria-label={`Nilai Final Quiz peserta #${idx + 1}`}
                            value={row.nilaiFinalQuiz}
                            onChange={(e) =>
                              updateScore(row.id, { nilaiFinalQuiz: e.target.value })
                            }
                            placeholder="Final Quiz"
                            title="Nilai Final Quiz"
                          />
                          <input
                            type="text"
                            className="input"
                            aria-label={`Nilai Akhir peserta #${idx + 1}`}
                            value={row.nilaiAkhir}
                            onChange={(e) => updateScore(row.id, { nilaiAkhir: e.target.value })}
                            placeholder="Nilai Akhir"
                            title="Nilai Akhir"
                          />
                          <input
                            type="text"
                            className="input"
                            aria-label={`Status kelulusan peserta #${idx + 1}`}
                            value={row.statusKelulusan}
                            onChange={(e) =>
                              updateScore(row.id, { statusKelulusan: e.target.value })
                            }
                            placeholder="Status (Lulus)"
                            title="Status Kelulusan"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {subTab === 'berita' && (
            <div>
              <div className="field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={data.tampilkanBeritaAcara}
                    onChange={(e) => onChange({ tampilkanBeritaAcara: e.target.checked })}
                  />
                  <span>Tampilkan Berita Acara Serah Terima Laporan</span>
                </label>
              </div>

              {data.tampilkanBeritaAcara && (
                <>
                  <div className="field">
                    <label className="field-label">Kop Instansi Berita Acara</label>
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.kopInstansi}
                      onChange={(e) => updateBerita({ kopInstansi: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Alamat Kop</label>
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.kopAlamat}
                      onChange={(e) => updateBerita({ kopAlamat: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Kontak Kop</label>
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.kopKontak}
                      onChange={(e) => updateBerita({ kopKontak: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Judul Berita Acara</label>
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.judulBaris1}
                      onChange={(e) => updateBerita({ judulBaris1: e.target.value })}
                    />
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.judulBaris2}
                      onChange={(e) => updateBerita({ judulBaris2: e.target.value })}
                    />
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.judulBaris3}
                      onChange={(e) => updateBerita({ judulBaris3: e.target.value })}
                    />
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.judulBaris4}
                      onChange={(e) => updateBerita({ judulBaris4: e.target.value })}
                    />
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.judulBaris5}
                      onChange={(e) => updateBerita({ judulBaris5: e.target.value })}
                    />
                  </div>

                  <div className="field">
                    <label className="field-label">Paragraf Pembuka</label>
                    <textarea
                      className="textarea"
                      style={{ minHeight: 62 }}
                      value={data.beritaAcara.paragrafPembuka}
                      onChange={(e) => updateBerita({ paragrafPembuka: e.target.value })}
                    />
                  </div>

                  <div className="field-grid" style={{ marginBottom: 12 }}>
                    <div className="field">
                      <label className="field-label">Nama Penyerah</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.namaPenyerah}
                        onChange={(e) => updateBerita({ namaPenyerah: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Jabatan</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.jabatanPenyerah}
                        onChange={(e) => updateBerita({ jabatanPenyerah: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Tempat Pelatihan</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.tempatPelatihan}
                        onChange={(e) => updateBerita({ tempatPelatihan: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Tanggal Pelatihan</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.tanggalPelatihan}
                        onChange={(e) => updateBerita({ tanggalPelatihan: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label className="field-label">Keterangan Penerima</label>
                    <input
                      type="text"
                      className="input"
                      value={data.beritaAcara.paragrafPenerima}
                      onChange={(e) => updateBerita({ paragrafPenerima: e.target.value })}
                    />
                  </div>

                  <div className="field-grid" style={{ marginBottom: 12 }}>
                    <div className="field">
                      <label className="field-label">Kota &amp; Tanggal TTD</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.kotaTanggal}
                        onChange={(e) => updateBerita({ kotaTanggal: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Nama Instansi Penutup</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.instansiPenutup}
                        onChange={(e) => updateBerita({ instansiPenutup: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="field-grid" style={{ marginBottom: 12 }}>
                    <div className="field">
                      <label className="field-label">Dibuat Oleh (Nama)</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.dibuatOlehNama}
                        onChange={(e) => updateBerita({ dibuatOlehNama: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Jabatan Dibuat Oleh</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.dibuatOlehJabatan}
                        onChange={(e) => updateBerita({ dibuatOlehJabatan: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Disetujui Oleh (Nama)</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.disetujuiOlehNama}
                        onChange={(e) => updateBerita({ disetujuiOlehNama: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Jabatan Disetujui Oleh</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.disetujuiOlehJabatan}
                        onChange={(e) => updateBerita({ disetujuiOlehJabatan: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Diterima Oleh (Nama)</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.diterimaOlehNama}
                        onChange={(e) => updateBerita({ diterimaOlehNama: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Jabatan Diterima Oleh</label>
                      <input
                        type="text"
                        className="input"
                        value={data.beritaAcara.diterimaOlehJabatan}
                        onChange={(e) => updateBerita({ diterimaOlehJabatan: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              )}

              <hr className="editor-divider" />

              <div className="field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={data.tampilkanHalamanTerimakasih}
                    onChange={(e) =>
                      onChange({ tampilkanHalamanTerimakasih: e.target.checked })
                    }
                  />
                  <span>Tampilkan Halaman Penutup (-TERIMAKASIH-)</span>
                </label>
              </div>

              {data.tampilkanHalamanTerimakasih && (
                <div className="field">
                  <label className="field-label">Tagline / Slogan Penutup</label>
                  <input
                    type="text"
                    className="input"
                    value={data.taglineInstansi}
                    onChange={(e) => onChange({ taglineInstansi: e.target.value })}
                    placeholder="Contoh: Integrated Training Solutions for Excellent"
                  />
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
