/*
 * Kategori dan butir Digital Checklist HRGA, disalin dari database/seeders/ChecklistTemplateSeeder.php dan ChecklistSeeder.php di
 * aplikasi asli. Tiap butir: [komponen, kriteria, jenis isian (kosong, number, atau date), hanya bulanan (1), hanya Sabtu (1)].
 * Plant dan lokasi di lab adalah contoh, aslinya dari database.
 */
export const DC_CATS = [
    {
        "code": "pengecekan_ruangan",
        "name": "Pengecekan Ruangan",
        "description": "Formulir Pengecekan Ruangan HRGA",
        "sections": [
            {
                "name": "A. KEBERSIHAN LANTAI",
                "items": [
                    [
                        "Lantai sudah di sapu dan bersih dari debu dan kotoran",
                        "Tidak ada debu, kotoran, atau noda",
                        "",
                        0,
                        0
                    ],
                    [
                        "Lantai tidak licin",
                        "Permukaan lantai kering dan tidak licin",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. KEBERSIHAN DINDING",
                "items": [
                    [
                        "Dinding bersih dari debu",
                        "Tidak ada debu atau kotoran menempel",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak ada coretan atau noda",
                        "Dinding bersih tanpa coretan",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. KEBERSIHAN MEJA & KURSI",
                "items": [
                    [
                        "Meja bersih dari debu",
                        "Permukaan meja bersih",
                        "",
                        0,
                        0
                    ],
                    [
                        "Kursi dalam kondisi bersih",
                        "Tidak ada debu atau kotoran",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "D. KEBERSIHAN JENDELA",
                "items": [
                    [
                        "Kaca jendela bersih",
                        "Tidak ada debu atau noda dan sudah di lap",
                        "",
                        0,
                        0
                    ],
                    [
                        "Frame jendela bersih",
                        "Tidak ada debu menempel dan sudah di lap",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "E. KEBERSIHAN COFFEE MAKER",
                "items": [
                    [
                        "Cek ampas kopi",
                        "Tidak ada ampas kopi tertinggal",
                        "",
                        0,
                        0
                    ],
                    [
                        "Cek air di mesin coffee",
                        "Air pada mesin tersedia",
                        "",
                        0,
                        0
                    ],
                    [
                        "Kebersihan mesin coffee maker",
                        "Tidak ada debu atau kotoran menempel",
                        "",
                        0,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_tandon",
        "name": "Pengecekan Tandon",
        "description": "Formulir Pengecekan Tandon Air HRGA",
        "sections": [
            {
                "name": "A. KONDISI FISIK",
                "items": [
                    [
                        "Tandon tidak bocor",
                        "Tidak ada kebocoran air",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tutup tandon rapat",
                        "Tutup terpasang dengan baik",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. KEBERSIHAN",
                "items": [
                    [
                        "Air jernih tidak keruh",
                        "Air bersih dan jernih",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak ada lumut",
                        "Dinding tandon bersih dari lumut",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. VOLUME AIR",
                "items": [
                    [
                        "Volume air mencukupi",
                        "Air minimal 70% kapasitas",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "D. PENGURASAN BULANAN",
                "items": [
                    [
                        "Pengurasan tandon",
                        "Tandon sudah dikuras dan dibersihkan",
                        "",
                        1,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_wastafel",
        "name": "Pengecekan Wastafel",
        "description": "Formulir Pengecekan Wastafel HRGA",
        "sections": [
            {
                "name": "A. KEBERSIHAN",
                "items": [
                    [
                        "Wastafel bersih dari noda",
                        "Tidak ada noda atau kerak",
                        "",
                        0,
                        0
                    ],
                    [
                        "Keran bersih mengkilap",
                        "Keran bersih tidak berkarat",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. FUNGSI",
                "items": [
                    [
                        "Keran air berfungsi normal",
                        "Air mengalir lancar",
                        "",
                        0,
                        0
                    ],
                    [
                        "Saluran pembuangan lancar",
                        "Air tidak menggenang",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. KELENGKAPAN",
                "items": [
                    [
                        "Sabun tersedia",
                        "Sabun cukup untuk digunakan",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tissue/handuk tersedia",
                        "Tissue atau handuk bersih tersedia",
                        "",
                        0,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_toilet",
        "name": "Pengecekan Toilet",
        "description": "Formulir Pengecekan Toilet HRGA",
        "sections": [
            {
                "name": "A. KEBERSIHAN",
                "items": [
                    [
                        "Toilet bowl bersih",
                        "Tidak ada noda atau kotoran",
                        "",
                        0,
                        0
                    ],
                    [
                        "Lantai toilet bersih",
                        "Lantai sudah di pel, kering dan bersih",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak ada bau tidak sedap",
                        "Ruangan wangi dan segar",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. FUNGSI",
                "items": [
                    [
                        "Flush toilet berfungsi",
                        "Air flush mengalir normal",
                        "",
                        0,
                        0
                    ],
                    [
                        "Kran air berfungsi",
                        "Air mengalir lancar",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. KELENGKAPAN",
                "items": [
                    [
                        "Tissue tersedia",
                        "Tissue cukup tersedia",
                        "",
                        0,
                        0
                    ],
                    [
                        "Sabun tersedia",
                        "Sabun cukup tersedia",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tempat sampah tersedia",
                        "Tempat sampah bersih dan tidak penuh",
                        "",
                        0,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_ac",
        "name": "Pengecekan AC",
        "description": "Formulir Pengecekan AC HRGA",
        "sections": [
            {
                "name": "A. KONDISI FISIK",
                "items": [
                    [
                        "Unit indoor bersih",
                        "Tidak ada debu berlebih",
                        "",
                        0,
                        0
                    ],
                    [
                        "Unit outdoor bersih",
                        "Tidak ada kotoran atau sampah",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. FUNGSI",
                "items": [
                    [
                        "AC menyala normal",
                        "Tidak ada bunyi aneh",
                        "",
                        0,
                        0
                    ],
                    [
                        "Suhu dingin optimal",
                        "Suhu sesuai setting",
                        "",
                        0,
                        0
                    ],
                    [
                        "Remote control berfungsi",
                        "Semua tombol responsif",
                        "",
                        0,
                        0
                    ],
                    [
                        "Suhu AC",
                        "Input angka (°C)",
                        "number",
                        0,
                        0
                    ],
                    [
                        "Suhu Ruangan",
                        "Input angka (°C)",
                        "number",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. PEMELIHARAAN",
                "items": [
                    [
                        "Filter bersih",
                        "Filter tidak kotor",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak ada kebocoran air",
                        "Tidak ada tetesan air",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "D. CLEANING MINGGUAN",
                "items": [
                    [
                        "Cleaning Mingguan",
                        "Wet Cleaning",
                        "",
                        0,
                        1
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_kendaraan",
        "name": "Pengecekan Kendaraan",
        "description": "Formulir Pengecekan Kendaraan HRGA",
        "sections": [
            {
                "name": "A. MESIN",
                "items": [
                    [
                        "Mesin dapat dihidupkan",
                        "Mesin hidup normal",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak ada bunyi aneh",
                        "Mesin halus tanpa bunyi",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak ada kebocoran oli",
                        "Tidak ada rembesan oli",
                        "",
                        0,
                        0
                    ],
                    [
                        "Radiator",
                        "radiator berfungsi dengan baik, putaran normal",
                        "",
                        0,
                        0
                    ],
                    [
                        "wiper",
                        "karet berfungsi dengan baik, putaran normal, air semprotan wiper ada",
                        "",
                        0,
                        0
                    ],
                    [
                        "body mobil",
                        "Tidak tergores, tidak penyok",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. BAN & REM",
                "items": [
                    [
                        "Tekanan ban normal",
                        "Ban tidak kempes",
                        "",
                        0,
                        0
                    ],
                    [
                        "Rem berfungsi baik",
                        "Rem responsif",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. LAMPU & KLAKSON",
                "items": [
                    [
                        "Lampu depan menyala",
                        "Semua lampu berfungsi",
                        "",
                        0,
                        0
                    ],
                    [
                        "Lampu belakang menyala",
                        "Lampu rem dan sein normal",
                        "",
                        0,
                        0
                    ],
                    [
                        "Klakson berfungsi",
                        "Klakson berbunyi normal",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "D. KEBERSIHAN",
                "items": [
                    [
                        "Interior bersih",
                        "Kabin bersih dan rapi",
                        "",
                        0,
                        0
                    ],
                    [
                        "Exterior bersih",
                        "Body kendaraan bersih",
                        "",
                        0,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_apar",
        "name": "Pengecekan APAR",
        "description": "Formulir Pengecekan APAR (Alat Pemadam Api Ringan) HRGA",
        "sections": [
            {
                "name": "A. KONDISI FISIK",
                "items": [
                    [
                        "Tabung tidak berkarat",
                        "Tidak ada karat berlebih",
                        "",
                        0,
                        0
                    ],
                    [
                        "Pin pengaman terpasang",
                        "Pin dan segel utuh",
                        "",
                        0,
                        0
                    ],
                    [
                        "Selang tidak retak",
                        "Selang dalam kondisi baik",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. TEKANAN",
                "items": [
                    [
                        "Pressure gauge di zona hijau",
                        "Jarum di area hijau",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. AKSES",
                "items": [
                    [
                        "Mudah dijangkau",
                        "Tidak terhalang barang",
                        "",
                        0,
                        0
                    ],
                    [
                        "Signage terlihat jelas",
                        "Tanda APAR jelas",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "D. DOKUMENTASI",
                "items": [
                    [
                        "Kartu inspeksi terisi",
                        "Kartu inspeksi up to date",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tanggal Expired",
                        "Tanggal kadaluarsa APAR",
                        "date",
                        0,
                        0
                    ],
                    [
                        "Bolak Balik Tabung",
                        "APAR sudah dilakukan bolak balik tabung",
                        "",
                        0,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_filter_air",
        "name": "Pengecekan Filter Air",
        "description": "Formulir Pengecekan Filter Air HRGA",
        "sections": [
            {
                "name": "A. KONDISI FILTER",
                "items": [
                    [
                        "Filter tidak kotor",
                        "Filter masih bersih",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak ada penyumbatan",
                        "Air mengalir lancar",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. KUALITAS AIR",
                "items": [
                    [
                        "Air jernih",
                        "Air tidak keruh",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak berbau",
                        "Air tidak berbau aneh",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. TEKANAN AIR",
                "items": [
                    [
                        "Tekanan air normal",
                        "Aliran air stabil",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "D. PENGGANTIAN FILTER",
                "items": [
                    [
                        "Penggantian Filter Spoon",
                        "Filter spoon sudah diganti",
                        "",
                        1,
                        0
                    ],
                    [
                        "Penggantian Filter GTC",
                        "Filter GTC sudah diganti",
                        "",
                        1,
                        0
                    ],
                    [
                        "Penggantian Filter GTO",
                        "Filter GTO sudah diganti",
                        "",
                        1,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_bangunan",
        "name": "Pengecekan Bangunan",
        "description": "Formulir Pengecekan Bangunan HRGA",
        "sections": [
            {
                "name": "A. STRUKTUR",
                "items": [
                    [
                        "Dinding tidak retak",
                        "Tidak ada keretakan struktural",
                        "",
                        0,
                        0
                    ],
                    [
                        "Atap tidak bocor",
                        "Tidak ada kebocoran",
                        "",
                        0,
                        0
                    ],
                    [
                        "Lantai tidak retak",
                        "Permukaan lantai rata",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. KELISTRIKAN",
                "items": [
                    [
                        "Lampu berfungsi semua",
                        "Tidak ada lampu mati",
                        "",
                        0,
                        0
                    ],
                    [
                        "Stop kontak berfungsi",
                        "Semua stop kontak normal",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. PINTU & JENDELA",
                "items": [
                    [
                        "Pintu dapat dibuka/ditutup",
                        "Engsel dan handle normal",
                        "",
                        0,
                        0
                    ],
                    [
                        "Jendela dapat dibuka/ditutup",
                        "Tidak macet atau rusak",
                        "",
                        0,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_exhaust",
        "name": "Pengecekan Exhaust",
        "description": "Checklist pengecekan kondisi exhaust",
        "sections": [
            {
                "name": "A. KONDISI FISIK",
                "items": [
                    [
                        "Baling baling",
                        "Bersih dan bebas dari penghalang",
                        "",
                        0,
                        0
                    ],
                    [
                        "Kasa",
                        "Bersih dan bebas dari penghalang",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. FUNGSI",
                "items": [
                    [
                        "Menyala normal",
                        "Lancar, tidak ada hambatan, sesuai kapasitas desain",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. Pemeliharaan",
                "items": [
                    [
                        "Pencucian",
                        "Dry Cleaning",
                        "",
                        0,
                        0
                    ]
                ]
            }
        ]
    },
    {
        "code": "pengecekan_ahu",
        "name": "Pengecekan AHU",
        "description": "Formulir Pengecekan AHU (Air Handling Unit)",
        "sections": [
            {
                "name": "A. KONDISI FISIK",
                "items": [
                    [
                        "Unit AHU bersih",
                        "Tidak ada debu berlebih",
                        "",
                        0,
                        0
                    ],
                    [
                        "Tidak ada karat",
                        "Body unit dalam kondisi baik",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "B. FILTER",
                "items": [
                    [
                        "HEPA filter bersih",
                        "filter tidak kotor, tidak tersumbat, masih efektif",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "C. FUNGSI",
                "items": [
                    [
                        "Blower berfungsi normal",
                        "Tidak ada bunyi aneh",
                        "",
                        0,
                        0
                    ],
                    [
                        "Cooling coil dingin",
                        "Suhu output sesuai",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "D. KELISTRIKAN",
                "items": [
                    [
                        "Panel kontrol normal",
                        "Tidak ada error",
                        "",
                        0,
                        0
                    ],
                    [
                        "Motor listrik normal",
                        "Tidak overheat",
                        "",
                        0,
                        0
                    ]
                ]
            },
            {
                "name": "E. PEMELIHARAAN",
                "items": [
                    [
                        "Cleaning AHU",
                        "Dry Cleaning",
                        "",
                        0,
                        0
                    ],
                    [
                        "Penggantian Filter AHU",
                        "Filter AHU sudah diganti",
                        "",
                        1,
                        0
                    ]
                ]
            }
        ]
    }
];
