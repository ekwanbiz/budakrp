// Data peta SMK Rantau Panjang 2026.
// Koordinat dalam "unit satelit" (gambar satelit dipusing 180° dan dibesarkan 3x); 1 unit ≈ 0.213 m.
// Bentuk & saiz: dijejak dari gambar satelit. Nama, bilik & aras: dari Pelan SMK Rantau Panjang, Klang 2026.
const K=0.213;
const J2='Dua kelas dalam satu petak (cth. 4J / 2J) berkongsi bilik yang sama.';
const F=[
// ---------- BLOK ----------
{id:'jasmine',n:'Blok Jasmine',t:'blok',c:'biru',r:[168,628,275,66],fl:[['Aras G',['5P / 2O','5O / 2N','5N / 2M','5M / 2L','4H / 2K','4F / 2D']]]},
{id:'ixora',n:'Blok Ixora',t:'blok',c:'merah',r:[125,715,305,72],fl:[
 ['Aras 3',['Tandas Murid (L)','4J / 2J','4I / 2I','4G / 2H','4E / 2G','4D / 2F','Bilik Elektrik']],
 ['Aras 2',['Tandas Murid (P)','Bilik Moral','Bilik Muzik','4A / 2B','4B / 2C','4C / 2E']],
 ['Aras 1',['Tandas','Bilik Kesihatan','Studio Seni 4','Bilik STEM','Bilik Ibnu Sina']],
 ['Aras G',['Laluan','Stor Sukan','Bilik Siaraya','Dataran Kastam']]]},
{id:'kastam',n:'Dataran Kastam',t:'dataran',c:'birumuda',r:[235,787,150,24],note:'Ruang terbuka berbumbung di aras bawah Blok Ixora.'},
{id:'frangipani',n:'Blok Frangipani',t:'blok',c:'kelabu',parts:[[155,805,243,65]],fl:[['Aras G',['Studio Seni 2','Studio Seni 1','Bilik Pengawas','4L / Peralihan','4K / 2R','(laluan)','3D / 2P','5G']]]},
{id:'eboni',n:'Blok Eboni',t:'blok',c:'merah',r:[500,812,185,43],fl:[['Aras G',['Makmal Microsoft','Bilik Persediaan','Makmal Android']]]},
{id:'bougainvilla',n:'Blok Bougainvilla',t:'blok',c:'merah',r:[130,915,300,72],fl:[
 ['Aras 2',['Bilik Tayangan','4M / 1R','4N / 1P','4O / 1O','Bilik KDP','Bilik Fotografi','Stor Pengakap','Stor KRS']],
 ['Aras 1',['Bilik Media','Pusat Sumber Sekolah','Bilik Nilam','Tandas Guru (P)','Tandas Guru (L)']],
 ['Aras G',['Kedai Fotostat','Koperasi','Dewan Bougainvilla','Bilik PAM','Laluan','Stor','Kedai Buku']]]},
{id:'hibiscus',n:'Blok Hibiscus',t:'blok',c:'merah',r:[460,925,245,72],fl:[
 ['Aras 2',['3E / 1C','3F / 1D','Bilik Bahasa Tamil','3G / 1E','3I / 1F','Tandas']],
 ['Aras 1',['3K / 1G','3L / 1H','Bilik Panitia','3M / 1I','3N / 1J','Tandas Murid (L)']],
 ['Aras G',['3H / 1K','3J / 1L','3O / 1M','3P / 1N','Pentas','Tandas Murid (P)']]]},
{id:'anggerik',n:'Blok Anggerik',t:'blok',c:'merah',r:[330,1020,225,70],fl:[
 ['Aras 2',['2KAA','3KAA / 2A','3A / 1KAA','3B / 1A','3C / 1B']],
 ['Aras 1',['Bilik SPBT','Bilik Guru 3','Studio Jahit','Studio Masak']],
 ['Aras G',['Studio Reka Cipta 1','Studio Reka Cipta 2','Studio RC','Studio Seni 3']]]},
{id:'kenanga',n:'Blok Kenanga',t:'blok',c:'merah',r:[494,648,350,77],fl:[
 ['Aras 3',['Tandas Murid (L)','5L','5K','5J','5H','5F','Tandas Murid (P)','5E']],
 ['Aras 2',['Tandas Murid (L)','5I','5D','5C','5B','5A','Tandas Murid (P)']],
 ['Aras 1',['Tandas Murid (L)','Bilik Pengurusan Peperiksaan','Bilik Dokumentasi','Makmal Bahasa','Bilik Mesyuarat Utama','Tandas Guru (L/P)']],
 ['Aras G',['Tandas Umum (L)','Stor Am','Bilik Disiplin','Bilik Kaunseling','Bilik Guru 2','Tandas Guru (L/P/OKU)']]]},
{id:'lavender',n:'Blok Lavender',t:'blok',c:'merah',parts:[[785,320,75,328],[745,515,40,45]],note:'Pelan menunjukkan 3 aras; susunan aras (mana di bawah, mana di atas) perlu disahkan.',fl:[
 ['Aras A',['Tandas Murid (P)','Makmal Omega','Makmal Delta','Makmal Zeta','Makmal Gamma']],
 ['Aras B',['Tandas Guru (L/P)','Pejabat Pentadbiran','Tangga','Bilik GKMP / Bilik Guru 1']],
 ['Aras C',['Tandas Murid (L)','Makmal Epsilon','Makmal Sigma','Makmal Beta','Makmal Alpha']]]},
{id:'dahlia',n:'Blok Dahlia',t:'blok',c:'kelabu',parts:[[35,792,75,210],[70,722,50,70]],fl:[['Aras G',['Bilik BBM','Stor','Bengkel Teknologi 2','Bengkel Elektrik & Elektronik 2','Bengkel Teknologi 1','Bengkel Elektrik & Elektronik 1']]],note:'Nama penuh bengkel tak dapat dibaca dengan jelas pada pelan.'},
{id:'gaharu',n:'Blok Gaharu',t:'blok',c:'merah',r:[810,801,60,142],fl:[['Aras G',['Studio Landskap','Bengkel Landskap']]],note:'Dalam pelan, Blok Gaharu bersambung hingga ke Surau An-Nur.'},
// ---------- KEMUDAHAN ----------
{id:'kantin',n:'Kantin',t:'kemudahan',c:'kelabu',parts:[[95,1040,135,85],[110,1125,115,64]],note:'Blok Cempaka. Sambungan ke selatan ikut pin cikgu (x 23.4-48, z 240-253.3).'},
{id:'pibg',n:'Dataran PIBG',t:'dataran',c:'merah',r:[230,987,100,165],note:'Dewan terbuka berbumbung, dengan pentas di hujung atas.'},
{id:'surau',n:'Surau An-Nur',t:'kemudahan',c:'merah',r:[735,1022,145,145]},
{id:'wakaf',n:'Wakaf An-Nur',t:'pondok',r:[772,1170,34,18]},
{id:'rumahguru',n:'Rumah Guru 1 & 2',t:'kemudahan',c:'kelabu',r:[812,1178,68,88]},
{id:'storsukan',n:'Stor Sukan',t:'kemudahan',c:'maroon',r:[490,888,95,28]},
{id:'basikal',n:'Tempat Letak Basikal',t:'kemudahan',c:'maroon',r:[585,888,140,28]},
{id:'pam',n:'Bilik Pam / Tangki Air',t:'kemudahan',c:'merah',r:[745,733,48,48]},
{id:'tangkiG',n:'Tangki',t:'lain',r:[812,948,56,36]},
{id:'tangkiB',n:'Tangki',t:'lain',r:[436,938,18,28]},
{id:'tnb',n:'TNB / IWK',t:'lain',c:'merah',r:[825,90,70,45]},
{id:'khb',n:'Bangunan Lama KHB',t:'kemudahan',c:'birumuda',r:[5,1098,95,50]},
{id:'anjung',n:'Anjung Koperasi',t:'pondok',c:'merah',r:[110,987,65,48]},
{id:'kawalan',n:'Pondok Kawalan',t:'pondok',r:[310,1213,42,20]},
{id:'kiosk',n:'Kiosk Usahawan',t:'kemudahan',c:'kelabu',r:[600,1110,62,30]},
{id:'stesen',n:'Stesen Kawalan Alam Sekitar',t:'kemudahan',c:'kelabu',r:[600,1190,28,30]},
{id:'wawasanP',n:'Pondok Wawasan',t:'pondok',r:[118,800,28,22]},
{id:'jauhari1',n:'Pondok Jauhari',t:'pondok',r:[338,1102,23,14]},
{id:'jauhari2',n:'Pondok Jauhari',t:'pondok',r:[523,1102,23,14]},
{id:'teratak',n:'Teratak Koperasi',t:'pondok',r:[417,995,36,20]},
{id:'galeri',n:'Galeri RC',t:'pondok',r:[505,1000,46,17]},
{id:'sudut',n:'Sudut Mesra',t:'pondok',r:[338,990,40,12]},
// ---------- SUKAN & DATARAN ----------
{id:'padang',n:'Padang Sekolah',t:'sukan',r:[140,45,415,545]},
{id:'futsal',n:'Gelanggang Futsal',t:'sukan',r:[600,160,90,142]},
{id:'takraw',n:'Gelanggang Sepak Takraw',t:'sukan',r:[805,738,75,45]},
{id:'sinar',n:'Dataran Sinar Ilmu / Parkir Terbuka 6',t:'dataran',r:[565,365,215,250]},
{id:'pentas',n:'Pentas Dataran Sinar Ilmu',t:'pentas',c:'kelabu',r:[677,474,28,56],note:'Pentas simen. Tepi kanan ikut pin cikgu (x 150.2, z 101-113); kedalaman anggaran 6 m.'},
// ---------- PARKIR ----------
{id:'pb2',n:'Parkir Berbumbung 2',t:'parkir',c:'maroon',r:[565,335,215,30]},
{id:'pb1',n:'Parkir Berbumbung 1',t:'parkir',c:'maroon',parts:[[350,1211,218,22],[552,1193,16,18]]},
{id:'p1',n:'Parkir Terbuka 1',t:'parkir',r:[335,1112,225,80]},
{id:'p2',n:'Parkir Terbuka 2',t:'parkir',r:[668,1108,26,112]},
{id:'p3',n:'Parkir Terbuka 3',t:'parkir',r:[590,1002,130,92]},
{id:'p4',n:'Parkir Terbuka 4',t:'parkir',r:[742,805,26,66]},
{id:'p5',n:'Parkir Terbuka 5',t:'parkir',r:[485,760,220,30]},
{id:'bangsalmoto',n:'Bangsal Motosikal',t:'parkir',c:'maroon',r:[776,896,19,70],note:'Ikut pin cikgu: panjang z 190.9-205.7 (14.8 m) pada x 167.3. Lebar 4 m ialah anggaran.'},
{id:'p7',n:'Parkir Terbuka 7',t:'parkir',r:[58,330,38,150]},
// ---------- TAMAN ----------
{id:'t1',n:'Taman Pinggiran 1',t:'taman',poly:[[8,1188],[262,1218],[262,1234],[8,1204]]},
{id:'t10',n:'Taman Pinggiran 2',t:'taman',poly:[[310,1241],[690,1285],[690,1299],[310,1255]]},
{id:'t2',n:'Laman Minda Sihat',t:'taman',r:[150,1160,95,36]},
{id:'t3',n:'Taman',t:'taman',r:[10,1158,90,18]},
{id:'t4',n:'Tapak Pertanian (Lama)',t:'taman',r:[5,1010,85,80]},
{id:'t5',n:'Tapak Fertigasi dan Akuaponik',t:'taman',r:[3,795,28,205]},
{id:'t7',n:'Taman Refleksologi',t:'taman',r:[118,828,22,150]},
{id:'t9',n:'Laman Nilam',t:'taman',r:[180,1000,45,32]},
{id:'t12',n:'Taman Arca',t:'taman',r:[400,1093,44,14]},
{id:'t16',n:'Taman Landskap',t:'taman',r:[762,885,40,100]},
{id:'t24',n:'Taman Palma',t:'taman',r:[430,876,52,32]},
{id:'t25',n:'Taman Bunga Raya',t:'taman',r:[345,876,62,32]},
{id:'t26',n:'Taman Kaktus',t:'taman',r:[262,876,70,32]},
{id:'t27',n:'Taman Wawasan',t:'taman',r:[160,876,92,32]},
{id:'t29',n:'Laman Inovasi Lestari',t:'taman',r:[338,1003,40,13]},
{id:'t30',n:'Taman SPBT',t:'taman',r:[384,993,28,22]},
{id:'t31',n:'Taman & Kolam Sains',t:'taman',r:[462,1000,38,17]},
{id:'t32',n:'Taman Herba',t:'taman',r:[560,1000,26,42]},
];
// Jalan dalam kawasan sekolah (garis tengah), dijejak dari satelit
const ROADS=[
 'M285 1250 V1150',                                   // Pintu Satu masuk
 'M285 1165 H335',                                    // ke Parkir 1
 'M285 1160 V1150',                                   // ke Dataran PIBG
 'M708 1050 L720 1009 L744 981 L751 900 L722 800 L715 753 H468 V607', // Parkir 1 → jalan kanan → keliling Kenanga
 'M577 607 H170 Q118 600 115 545 V40',                // jalan keliling padang → Pintu Tiga
 'M712 1300 V1045',                                   // Pintu Dua
 'M900 190 Q820 175 760 235 Q715 270 705 305',
 'M582 394 H723 V608 H582 V394',                       // jalan keliling Dataran Sinar Ilmu (cikgu, Mod Semak)
 'M556 1128 L590 1089',                              // sambungan Parkir Terbuka 1 ↔ Parkir Terbuka 3 (cikgu, Mod Semak)
];
const GATES=[['Pintu Satu',285,1239,1],['Pintu Dua',712,1289,0],['Pintu Tiga',115,36,0]];
const TYPES={pentas:['Pentas','#9a9a95'],blok:['Blok','#b23a30'],kemudahan:['Kemudahan','#7b6a58'],dataran:['Dataran','#8a7a3a'],sukan:['Sukan','#3f8f3a'],parkir:['Parkir','#5f6b74'],taman:['Taman','#4f9d4f'],pondok:['Pondok','#c9862b'],lain:['Lain-lain','#888']};
const ROOF={merah:['#d0483c','#b23a30'],biru:['#5aa7dd','#3f8cc4'],birumuda:['#9fd0ee','#7fb8dc'],kelabu:['#9aa1a6','#7f868b'],maroon:['#8e3a36','#742e2b']};

export {K,F,ROADS,GATES,ROOF};
